// @vitest-environment node
import { createHmac } from 'node:crypto';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as webhook } from '@/app/api/razorpay/webhook/route';
import { confirmPayment, startPayment } from '@/app/checkout/order/[token]/actions';
import { overrideDb, type Db } from '@/lib/db';
import { getOrder, listEmails, placeOrder } from '@/lib/orders/store';
import type { SavedOrder } from '@/lib/orders/types';
import type { RazorpayPayment } from '@/lib/payments/razorpay';
import { syncUnsettled } from '@/lib/payments/sync';
import { onHand, orderInput, stockUp, testDb } from './helpers.orders';

const background: Promise<unknown>[] = [];
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  after: (work: () => Promise<unknown>) => void background.push(work()),
}));
vi.mock('next/cache', () => ({ revalidatePath: () => {} }));

const SECRET = 'key-secret';
const HOOK_SECRET = 'hook-secret';
const sign = (secret: string, text: string) => createHmac('sha256', secret).update(text).digest('hex');

let db: Db;
let reset: () => Promise<void>;
/** What the pretend Razorpay holds, and every call made to it. */
let payments: Map<string, RazorpayPayment[]>;
let calls: { method: string; path: string; body: Record<string, unknown> | null }[];
let down: boolean;

beforeAll(async () => {
  ({ db, reset } = await testDb());
}, 30_000);

beforeEach(async () => {
  await reset();
  overrideDb(db);
  payments = new Map();
  calls = [];
  down = false;
  background.length = 0;
  vi.stubEnv('PAYMENTS_MODE', 'test');
  vi.stubEnv('DATABASE_URL', 'postgres://unused');
  vi.stubEnv('VERCEL_ENV', 'preview');
  vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_x');
  vi.stubEnv('RAZORPAY_KEY_SECRET', SECRET);
  vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', HOOK_SECRET);
  vi.stubEnv('RESEND_API_KEY', '');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
    const { host, pathname } = new URL(String(url));
    expect(host).toBe('api.razorpay.com');
    expect(new Headers(init?.headers).get('authorization')).toBe(`Basic ${btoa(`rzp_test_x:${SECRET}`)}`);
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    calls.push({ method: init?.method ?? 'GET', path: pathname, body });
    if (down) return new Response('{}', { status: 500 });

    if (pathname === '/v1/orders') {
      const id = `order_${calls.length}`;
      payments.set(id, []);
      return Response.json({ id });
    }
    const [, , kind, id] = pathname.split('/');
    if (kind === 'orders') return Response.json({ items: payments.get(id) ?? [] });
    const payment = [...payments.values()].flat().find((entry) => entry.id === id)!;
    if (payment.captured) return new Response('{}', { status: 400 });
    Object.assign(payment, { status: 'captured', captured: true });
    return Response.json(payment);
  });
});

afterEach(() => {
  overrideDb(null);
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const fresh = async (order: SavedOrder) => (await getOrder(db, 'id', order.id))!;
const kinds = async (order: SavedOrder) => (await listEmails(db, order.id)).map((email) => email.kind);

/** An order whose customer has Razorpay's window open. */
async function opened(quantity = 3): Promise<SavedOrder> {
  const result = await placeOrder(db, orderInput(quantity));
  if (!result.ok) throw new Error('short');
  const started = await startPayment(result.order.token);
  if (!('details' in started)) throw new Error(JSON.stringify(started));
  return fresh(result.order);
}

/** The customer pays, as Razorpay sees it. */
function payAt(order: SavedOrder, extra: Partial<RazorpayPayment> = {}): RazorpayPayment {
  const payment: RazorpayPayment = {
    id: `pay_${order.number}`,
    order_id: order.provider_order_id,
    status: 'captured',
    captured: true,
    amount: order.total * 100,
    amount_refunded: 0,
    ...extra,
  };
  payments.get(order.provider_order_id!)!.unshift(payment);
  return payment;
}

const confirm = (order: SavedOrder, paymentId: string, signature?: string) =>
  confirmPayment(order.token, {
    paymentId,
    signature: signature ?? sign(SECRET, `${order.provider_order_id}|${paymentId}`),
  });

async function message(payment: object, event = 'payment.captured', signature?: string) {
  const body = JSON.stringify({ event, payload: { payment: { entity: payment } } });
  const response = await webhook(
    new Request('http://localhost/api/razorpay/webhook', {
      method: 'POST',
      headers: { 'x-razorpay-signature': signature ?? sign(HOOK_SECRET, body) },
      body,
    }),
  );
  await Promise.all(background);
  return response.status;
}

describe('opening the payment window', () => {
  it('asks Razorpay for the full amount in paise, and hands out no secret', async () => {
    const { order } = (await placeOrder(db, orderInput(3))) as { order: SavedOrder };
    const started = await startPayment(order.token);
    expect(calls[0].body).toMatchObject({ amount: order.total * 100, currency: 'INR', receipt: order.number });
    expect(started).toMatchObject({ details: { key: 'rzp_test_x', amount: order.total * 100 } });
    expect(JSON.stringify(started)).not.toContain(SECRET);
  });

  it('pays against one Razorpay order, however often Pay is pressed', async () => {
    const { order } = (await placeOrder(db, orderInput(3))) as { order: SavedOrder };
    const results = await Promise.all([1, 2, 3].map(() => startPayment(order.token)));
    const again = await startPayment(order.token);
    const ids = [...results, again].map((result) => 'details' in result && result.details.orderId);
    expect(new Set(ids).size).toBe(1);
    expect((await fresh(order)).provider_order_id).toBe(ids[0]);
  });

  it('refuses when the packs have gone since, before any money can move', async () => {
    await stockUp(db, 3);
    const { order } = (await placeOrder(db, orderInput(3))) as { order: SavedOrder };
    await db.query('update orders set hold_expires_at = now()');
    await placeOrder(db, orderInput(3));
    expect(await startPayment(order.token)).toMatchObject({ error: expect.stringContaining('sold out') });
    expect(calls).toHaveLength(0);
  });

  it('says nothing was charged when Razorpay is down', async () => {
    const { order } = (await placeOrder(db, orderInput(3))) as { order: SavedOrder };
    down = true;
    expect(await startPayment(order.token)).toMatchObject({ error: expect.stringContaining('Nothing was charged') });
  });
});

describe('when the browser says it paid', () => {
  it('marks the order paid once Razorpay agrees', async () => {
    const order = await opened();
    expect(await confirm(order, payAt(order).id)).toEqual({ paid: true });
    expect(await fresh(order)).toMatchObject({ status: 'paid', payment_id: `pay_${order.number}` });
  });

  it('refuses a made-up signature without asking Razorpay', async () => {
    const order = await opened();
    const before = calls.length;
    expect(await confirm(order, 'pay_fake', 'f'.repeat(64))).toEqual({ paid: false });
    expect(await confirm(order, 'pay_fake', '')).toEqual({ paid: false });
    expect(calls).toHaveLength(before);
    expect((await fresh(order)).status).toBe('awaiting');
  });

  it("refuses another order's payment", async () => {
    const [cheap, dear] = [await opened(3), await opened(4)];
    const paid = payAt(cheap);
    const borrowed = sign(SECRET, `${cheap.provider_order_id}|${paid.id}`);
    expect(await confirm(dear, paid.id, borrowed)).toEqual({ paid: false });
    expect((await fresh(dear)).status).toBe('awaiting');
  });

  it('accepts a payment the bank has only approved so far', async () => {
    const order = await opened();
    const { id } = payAt(order, { status: 'authorized', captured: false });
    expect(await confirm(order, id)).toEqual({ paid: true });
    expect(calls.at(-1)).toMatchObject({ path: `/v1/payments/${id}/capture`, body: { amount: order.total * 100 } });
  });

  it('does not call an order paid while Razorpay cannot be asked', async () => {
    const order = await opened();
    const { id } = payAt(order);
    down = true;
    expect(await confirm(order, id)).toEqual({ paid: false });
    down = false;
    expect(await confirm(order, id)).toEqual({ paid: true });
  });
});

describe("Razorpay's own messages", () => {
  it('pays the order even when the customer closed the browser', async () => {
    await stockUp(db, 10);
    const order = await opened();
    expect(await message(payAt(order))).toBe(200);
    expect((await fresh(order)).status).toBe('paid');
    expect(await onHand(db)).toBe(7);
  });

  it('counts once when the browser, two messages and a look-up all report it', async () => {
    await stockUp(db, 10);
    const order = await opened();
    const paid = payAt(order);
    await Promise.all([confirm(order, paid.id), message(paid), message(paid, 'order.paid'), syncUnsettled(db)]);
    expect(await onHand(db)).toBe(7);
    expect(await kinds(order)).toEqual(['customer_paid', 'shop_paid']);
  });

  it('turns away a message that Razorpay did not sign', async () => {
    const order = await opened();
    expect(await message(payAt(order), 'payment.captured', 'f'.repeat(64))).toBe(400);
    expect(await message(payAt(order), 'payment.captured', '')).toBe(400);
    expect((await fresh(order)).status).toBe('awaiting');
    vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', '');
    expect(await message(payAt(order))).toBe(503);
  });

  it('keeps an order open after a failed try, and ignores a late failure', async () => {
    const order = await opened();
    await message(payAt(order, { id: 'pay_1', status: 'failed', captured: false }), 'payment.failed');
    expect(await fresh(order)).toMatchObject({ status: 'awaiting', payment_failed_at: expect.any(Date) });
    await message(payAt(order, { id: 'pay_2' }));
    await message(payAt(order, { id: 'pay_1', status: 'failed', captured: false }), 'payment.failed');
    expect((await fresh(order)).status).toBe('paid');
  });

  it('records a refund, and never thanks someone for a payment given back', async () => {
    const order = await opened();
    const paid = payAt(order);
    // The refund's message is the first the store hears of the order.
    await message({ ...paid, amount_refunded: paid.amount }, 'refund.processed');
    await message(paid);
    expect((await fresh(order)).status).toBe('refunded');
    expect(await kinds(order)).toEqual(['customer_refunded']);
  });

  it('ignores the return of a payment that was never accepted', async () => {
    const order = await opened();
    const lapsed = payAt(order, { status: 'refunded', captured: false, amount_refunded: order.total * 100 });
    expect(await message(lapsed, 'refund.processed')).toBe(200);
    expect((await fresh(order)).status).toBe('awaiting');
  });

  it('accepts and forgets what is not about one of its orders', async () => {
    expect(await message({ id: 'pay_z', order_id: 'order_elsewhere', status: 'captured', captured: true, amount: 100 })).toBe(200);
    expect(await message({}, 'settlement.processed')).toBe(200);
  });

  it('asks for the message again when it cannot be written down', async () => {
    const order = await opened();
    const paid = payAt(order);
    overrideDb({ query: () => Promise.reject(new Error('down')), tx: () => Promise.reject(new Error('down')) });
    expect(await message(paid)).toBe(500);
  });
});

describe('without any message at all', () => {
  it('finds a payment when the seller opens the orders page', async () => {
    const order = await opened();
    payAt(order);
    await syncUnsettled(db);
    expect((await fresh(order)).status).toBe('paid');
  });

  it('leaves the orders page working when Razorpay is down', async () => {
    await opened();
    down = true;
    await expect(syncUnsettled(db)).resolves.toBeUndefined();
  });
});

it('keeps keys and customers out of the logs', async () => {
  const order = await opened();
  payAt(order);
  down = true;
  await confirm(order, `pay_${order.number}`);
  await confirm(order, 'pay_fake', 'nonsense');
  const logged = JSON.stringify(vi.mocked(console.error).mock.calls);
  expect(logged).toContain('500');
  for (const secret of [SECRET, HOOK_SECRET, order.email, order.phone, order.token]) {
    expect(logged).not.toContain(secret);
  }
});
