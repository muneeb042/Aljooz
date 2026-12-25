// @vitest-environment node
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Db } from '@/lib/db';
import { requestCode, sessionEmail, signIn, signOut } from '@/lib/orders/auth';
import { isTestMode } from '@/lib/orders/config';
import { getOrder, listEmails, recordPaid } from '@/lib/orders/store';
import { deliverEmails, MAX_ATTEMPTS, retryEmails } from '@/lib/email/outbox';
import { renderOrderEmail } from '@/lib/email/order-emails';
import { getCheckoutMode } from '@/lib/payments/provider';
import { formatINR } from '@/lib/utils/format';
import { customer, place, testDb } from './helpers.orders';

let db: Db;
let reset: () => Promise<void>;
let sent: { key: string | null; body: { to: string[]; subject: string; text: string } }[];
let mailStatus: number;

const SELLER = 'seller@example.com';
const T0 = new Date('2026-12-25T06:00:00Z');
const after = (minutes: number) => new Date(T0.getTime() + minutes * 60_000);

beforeAll(async () => {
  ({ db, reset } = await testDb());
}, 30_000);

beforeEach(async () => {
  await reset();
  sent = [];
  mailStatus = 200;
  vi.stubEnv('PAYMENTS_MODE', 'test');
  vi.stubEnv('DATABASE_URL', 'postgres://unused');
  vi.stubEnv('VERCEL_ENV', 'preview');
  vi.stubEnv('ORDER_ADMIN_EMAILS', ` Seller@example.com, helper@example.com`);
  vi.stubEnv('ORDER_NOTIFY_EMAILS', '');
  vi.stubEnv('RESEND_API_KEY', '');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
    const headers = new Headers(init?.headers);
    sent.push({ key: headers.get('idempotency-key'), body: JSON.parse(String(init?.body)) });
    return new Response('{}', { status: mailStatus });
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

async function paidOrder(extra: Parameters<typeof place>[2] = {}) {
  const order = await place(db, 3, extra);
  await recordPaid(db, {
    providerOrderId: order.provider_order_id!,
    paymentId: `pay_${order.number}`,
    amount: order.total,
  });
  return (await getOrder(db, 'id', order.id))!;
}

describe('sending order emails', () => {
  it('waits when no mail service is set up, then sends each once', async () => {
    const order = await paidOrder({ mode: 'live' });
    await deliverEmails(db, order.id);
    expect(sent).toHaveLength(0);

    vi.stubEnv('RESEND_API_KEY', 'test');
    await Promise.all([deliverEmails(db, order.id), deliverEmails(db), deliverEmails(db)]);
    expect(sent.map((mail) => mail.body.to).sort()).toEqual([
      [customer.email],
      [SELLER, 'helper@example.com'],
    ]);
    expect(new Set(sent.map((mail) => mail.key)).size).toBe(2);
    expect((await listEmails(db, order.id)).every((email) => email.status === 'sent')).toBe(true);
  });

  it('never writes to the address on a test order', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test');
    await deliverEmails(db, (await paidOrder()).id);
    expect(sent).toHaveLength(2);
    expect(JSON.stringify(sent.map((mail) => mail.body.to))).not.toContain(customer.email);
  });

  it('tries a failed email again, gives up after five, and can be told to retry', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test');
    mailStatus = 500;
    const order = await paidOrder();
    for (let i = 0; i < MAX_ATTEMPTS + 2; i += 1) await deliverEmails(db, order.id);
    expect(sent).toHaveLength(MAX_ATTEMPTS * 2);
    mailStatus = 200;
    await retryEmails(db, order.id);
    expect((await listEmails(db, order.id)).map((email) => email.status)).toEqual(['sent', 'sent']);
  });

  it('picks up an email whose sender stopped halfway', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test');
    const order = await paidOrder();
    await db.query(`update emails set status = 'sending', claimed_at = $1`, [T0]);
    await deliverEmails(db, order.id, after(1));
    expect(sent).toHaveLength(0);
    await deliverEmails(db, order.id, after(3));
    expect(sent).toHaveLength(2);
  });

  it('keeps customer details out of the logs', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test');
    mailStatus = 422;
    await deliverEmails(db, (await paidOrder()).id);
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls);
    expect(logged).toContain('422');
    expect(logged).not.toContain(customer.email);
    expect(logged).not.toContain(customer.fullName);
  });
});

describe('what the emails say', () => {
  it('gives the customer the number, items, total and address', async () => {
    const order = await paidOrder({ mode: 'live' });
    const { subject, text, html } = renderOrderEmail('customer_paid', order);
    expect(subject).toContain(order.number);
    for (const part of [order.lines[0].name, formatINR(order.total), customer.address1]) {
      expect(text).toContain(part);
      expect(html).toContain(part);
    }
  });

  it('marks a test order as one', async () => {
    const { subject, text } = renderOrderEmail('shop_paid', await paidOrder());
    expect(subject).toMatch(/^\[Test\]/);
    expect(text).toContain('No money moved');
  });

  it('shows markup typed by a customer as plain text', async () => {
    const order = await paidOrder({ mode: 'live' });
    const { html } = renderOrderEmail('shop_paid', { ...order, notes: '<img src=x onerror=1>' });
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img');
  });

  it('names the courier, and the amount refunded', async () => {
    const order = await paidOrder({ mode: 'live' });
    const shipped = { ...order, courier: 'India Post', tracking_number: 'EZ9' };
    expect(renderOrderEmail('customer_shipped', shipped).text).toContain('Tracking number: EZ9');
    expect(renderOrderEmail('customer_refunded', order, 250).text).toContain(formatINR(250));
  });
});

describe('signing in to the orders page', () => {
  const codeFor = async (email: string, now = T0) => (await requestCode(db, email, now)).shownCode;

  it('lets a named address in with its code, once', async () => {
    const code = await codeFor('SELLER@example.com ');
    const token = await signIn(db, SELLER, code!, after(1));
    expect(await sessionEmail(db, token!, after(2))).toBe(SELLER);
    expect(await signIn(db, SELLER, code!, after(2))).toBeNull();
    await signOut(db, token!);
    expect(await sessionEmail(db, token!, after(3))).toBeNull();
  });

  it('gives a stranger nothing', async () => {
    expect(await requestCode(db, 'stranger@example.com', T0)).toEqual({});
    expect(await db.query('select 1 from login_codes')).toHaveLength(0);
    expect(await signIn(db, 'stranger@example.com', '000000', T0)).toBeNull();
    expect(await sessionEmail(db, 'made-up', T0)).toBeNull();
  });

  it('refuses a code that is late, or after five wrong guesses', async () => {
    const code = (await codeFor(SELLER))!;
    expect(await signIn(db, SELLER, code, after(11))).toBeNull();

    const next = (await codeFor(SELLER, after(12)))!;
    const wrong = next === '111111' ? '222222' : '111111';
    for (let i = 0; i < 5; i += 1) await signIn(db, SELLER, wrong, after(13));
    expect(await signIn(db, SELLER, next, after(13))).toBeNull();
  });

  it('stops sending codes after five in a quarter of an hour', async () => {
    const codes = await Promise.all([1, 2, 3, 4, 5, 6, 7].map(() => codeFor(SELLER)));
    expect(codes.filter(Boolean)).toHaveLength(5);
    expect(await codeFor(SELLER, after(16))).toBeDefined();
  });

  it('ends a session when it expires or the address is taken off the list', async () => {
    const token = await signIn(db, SELLER, (await codeFor(SELLER))!, T0);
    expect(await sessionEmail(db, token!, after(15 * 24 * 60))).toBeNull();
    vi.stubEnv('ORDER_ADMIN_EMAILS', 'helper@example.com');
    expect(await sessionEmail(db, token!, after(1))).toBeNull();
  });

  it('emails the code, and shows it on the page only on a trial copy', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test');
    expect(await codeFor(SELLER)).toBeUndefined();
    expect(sent[0].body.text).toMatch(/\d{6} is your code/);

    vi.stubEnv('RESEND_API_KEY', '');
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(await codeFor(SELLER)).toBeUndefined();
  });
});

describe('test mode', () => {
  it('can never be on in production, nor without a database', () => {
    expect(getCheckoutMode()).toBe('test');
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(isTestMode()).toBe(false);
    expect(getCheckoutMode()).not.toBe('test');
    // On any other host the public store is known by its address.
    vi.stubEnv('VERCEL_ENV', '');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://aljooz.com');
    expect(isTestMode()).toBe(false);
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://trial.example.com');
    expect(isTestMode()).toBe(true);
    vi.stubEnv('DATABASE_URL', '');
    expect(isTestMode()).toBe(false);
  });
});
