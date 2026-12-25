// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '@/lib/db';
import {
  getOrder,
  listEmails,
  listOrders,
  listStock,
  markPacked,
  markShipped,
  placeOrder,
  recordPaid,
  recordPaymentFailed,
  recordRefund,
  renewHold,
  setStock,
  undoPacked,
} from '@/lib/orders/store';
import type { SavedOrder } from '@/lib/orders/types';
import { customer, onHand, orderInput, pack, place, stockUp, testDb } from './helpers.orders';

let db: Db;
let reset: () => Promise<void>;

beforeAll(async () => {
  ({ db, reset } = await testDb());
}, 30_000);
beforeEach(() => reset());

const T0 = new Date('2026-12-25T06:00:00Z');
const after = (minutes: number) => new Date(T0.getTime() + minutes * 60_000);

const pay = (order: SavedOrder, now = after(5), paymentId = `pay_${order.number}`) =>
  recordPaid(db, { providerOrderId: order.provider_order_id!, paymentId, amount: order.total, now });
const refund = (order: SavedOrder, refundedTotal = order.total, paymentId = `pay_${order.number}`) =>
  recordRefund(db, {
    providerOrderId: order.provider_order_id!,
    paymentId,
    refundedTotal,
    now: after(60),
  });
const fresh = async (order: SavedOrder) => (await getOrder(db, 'id', order.id))!;
const kinds = async (order: SavedOrder) => (await listEmails(db, order.id)).map((email) => email.kind);

describe('placing an order', () => {
  it('saves what was bought, for whom and at what price', async () => {
    const order = await fresh(await place(db, 3, { now: T0 }));
    expect(order).toMatchObject({
      status: 'awaiting',
      full_name: customer.fullName,
      total: orderInput(3).totals.total,
      payment_id: null,
    });
    expect(order.number).toMatch(/^AJ-\d+$/);
    expect(order.lines).toMatchObject([{ variant_id: pack.id, quantity: 3, unit_price: pack.price }]);
    expect(await kinds(order)).toEqual([]);
  });

  it('gives the last packs to one buyer when two order together', async () => {
    await stockUp(db, 3);
    const results = await Promise.all([1, 2, 3, 4].map(() => placeOrder(db, orderInput(3, { now: T0 }))));
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(results.find((result) => !result.ok)).toMatchObject({
      short: [{ variantId: pack.id, available: 0 }],
    });
  });

  it('gives one order for one attempt, however often it is sent', async () => {
    await stockUp(db, 3);
    const input = orderInput(3, { now: T0, idempotencyKey: 'attempt-0001' });
    const results = await Promise.all([1, 2, 3].map(() => placeOrder(db, input)));
    const numbers = results.map((result) => (result.ok ? result.order.number : 'refused'));
    expect(new Set(numbers).size).toBe(1);
    expect(numbers[0]).not.toBe('refused');
    expect(await listOrders(db, 'all')).toHaveLength(1);
  });

  it('frees the packs of an abandoned order after 30 minutes', async () => {
    await stockUp(db, 3);
    await place(db, 3, { now: T0 });
    expect((await placeOrder(db, orderInput(3, { now: after(29) }))).ok).toBe(false);
    expect((await placeOrder(db, orderInput(3, { now: after(31) }))).ok).toBe(true);
  });

  it('lets a customer change their mind without losing the packs to themselves', async () => {
    await stockUp(db, 4);
    const first = await place(db, 4, { now: T0 });
    const second = await placeOrder(db, orderInput(3, { now: after(1), replacesToken: first.token }));
    expect(second.ok).toBe(true);
  });

  it('leaves no trace of a refused order', async () => {
    await stockUp(db, 1);
    expect((await placeOrder(db, orderInput(3, { now: T0 }))).ok).toBe(false);
    expect(await listOrders(db, 'all')).toEqual([]);
  });
});

describe('payments', () => {
  it('marks the order paid, takes the stock and writes both emails', async () => {
    await stockUp(db, 10);
    const order = await place(db, 3, { now: T0 });
    expect(await pay(order)).toBe('paid');
    expect((await fresh(order)).status).toBe('paid');
    expect(await onHand(db)).toBe(7);
    expect(await kinds(order)).toEqual(['customer_paid', 'shop_paid']);
  });

  it('counts a repeated payment message once, even all at the same moment', async () => {
    await stockUp(db, 10);
    const order = await place(db, 3, { now: T0 });
    const outcomes = await Promise.all([1, 2, 3, 4].map(() => pay(order)));
    expect(outcomes.filter((outcome) => outcome === 'paid')).toHaveLength(1);
    expect(await onHand(db)).toBe(7);
    expect(await kinds(order)).toHaveLength(2);
  });

  it('keeps holding the packs after a failed payment, then takes the next one', async () => {
    await stockUp(db, 3);
    const order = await place(db, 3, { now: T0 });
    await recordPaymentFailed(db, order.provider_order_id!, after(2));
    expect((await placeOrder(db, orderInput(3, { now: after(3) }))).ok).toBe(false);
    expect(await pay(order)).toBe('paid');
  });

  it('ignores a failure that arrives after the payment', async () => {
    const order = await place(db, 3, { now: T0 });
    await pay(order);
    await recordPaymentFailed(db, order.provider_order_id!, after(6));
    expect(await fresh(order)).toMatchObject({ status: 'paid', payment_failed_at: null });
  });

  it('accepts a late payment while the packs are still there', async () => {
    await stockUp(db, 3);
    const order = await place(db, 3, { now: T0 });
    expect(await pay(order, after(90))).toBe('paid');
    expect(await fresh(order)).toMatchObject({ stock_short: false, stock_taken: true });
  });

  it('flags a late payment whose packs were sold, and never oversells', async () => {
    await stockUp(db, 3);
    const late = await place(db, 3, { now: T0 });
    const other = await place(db, 3, { now: after(31) });
    await pay(other, after(32));
    expect(await pay(late, after(33))).toBe('paid');
    expect(await fresh(late)).toMatchObject({ stock_short: true, stock_taken: false });
    expect(await onHand(db)).toBe(0);
    expect(await markPacked(db, late.number)).toMatchObject({ ok: false });
  });

  it('does not let a late payment take packs that someone else is paying for', async () => {
    await stockUp(db, 3);
    const late = await place(db, 3, { now: T0 });
    const other = await place(db, 3, { now: after(31) });
    await pay(late, after(32));
    expect((await fresh(late)).stock_short).toBe(true);
    await pay(other, after(33));
    expect((await fresh(other)).stock_short).toBe(false);
  });

  it('asks a person to look at a second payment or a wrong amount', async () => {
    const order = await place(db, 3, { now: T0 });
    await pay(order);
    expect(await pay(order, after(6), 'pay_second')).toBe('needs-attention');
    expect((await fresh(order)).attention).toContain('pay_second');

    const cheap = await place(db, 3, { now: T0 });
    const wrong = { providerOrderId: cheap.provider_order_id!, paymentId: 'pay_x', amount: 1 };
    expect(await recordPaid(db, wrong)).toBe('needs-attention');
    expect((await fresh(cheap)).status).toBe('awaiting');
    expect((await listOrders(db, 'pack')).map((row) => row.number)).toContain(cheap.number);
  });

  it('does not know a payment for an order it never made', async () => {
    const stray = { providerOrderId: 'order_none', paymentId: 'pay_none', amount: 1 };
    expect(await recordPaid(db, stray)).toBe('unknown-order');
  });

  it('renews an expired hold only while the packs are there', async () => {
    await stockUp(db, 3);
    const order = await place(db, 3, { now: T0 });
    expect(await renewHold(db, order.token, after(40))).toBe(true);
    // Nearly run out counts as run out: paying takes a few minutes.
    expect(await renewHold(db, order.token, after(65))).toBe(true);
    expect((await placeOrder(db, orderInput(3, { now: after(41) }))).ok).toBe(false);
    await place(db, 3, { now: after(100) });
    expect(await renewHold(db, order.token, after(101))).toBe(false);
  });
});

describe('refunds', () => {
  it('returns packs that never left, once, and tells the customer once', async () => {
    await stockUp(db, 10);
    const order = await place(db, 3, { now: T0 });
    await pay(order);
    await Promise.all([refund(order), refund(order), refund(order)]);
    expect((await fresh(order)).status).toBe('refunded');
    expect(await onHand(db)).toBe(10);
    expect((await kinds(order)).filter((kind) => kind === 'customer_refunded')).toHaveLength(1);
  });

  it('does not put a shipped parcel back on the shelf', async () => {
    await stockUp(db, 10);
    const order = await place(db, 3, { now: T0 });
    await pay(order);
    await markPacked(db, order.number);
    await markShipped(db, order.number, { courier: 'India Post', trackingNumber: 'EZ1' });
    await refund(order);
    expect(await onHand(db)).toBe(7);
  });

  it('keeps an order going after a part refund, and writes about each one', async () => {
    const order = await place(db, 3, { now: T0 });
    await pay(order);
    await refund(order, 100);
    expect(await fresh(order)).toMatchObject({ status: 'paid', refunded_amount: 100 });
    await refund(order, 250);
    await refund(order, 100);
    expect((await fresh(order)).refunded_amount).toBe(250);
    expect((await listEmails(db, order.id)).map((email) => email.amount)).toEqual([null, null, 100, 250]);
  });

  it('stays refunded when the payment message turns up after the refund', async () => {
    await stockUp(db, 10);
    const order = await place(db, 3, { now: T0 });
    await refund(order);
    await pay(order);
    expect((await fresh(order)).status).toBe('refunded');
    expect(await onHand(db)).toBe(10);
    expect(await kinds(order)).toEqual(['customer_refunded']);
  });
});

describe('a double payment', () => {
  it('stands as one paid order once the second payment is given back', async () => {
    const order = await place(db, 3, { now: T0 });
    await pay(order);
    await pay(order, after(6), 'pay_second');
    await refund(order, order.total, 'pay_second');
    expect(await fresh(order)).toMatchObject({ status: 'paid', refunded_amount: 0, attention: null });
    expect(await kinds(order)).toEqual(['customer_paid', 'shop_paid']);
  });
});

describe('packing and shipping', () => {
  const parcel = { courier: 'India Post', trackingNumber: 'EZ123456789IN' };

  it('goes paid, packed, shipped, and only in that order', async () => {
    const order = await place(db, 3, { now: T0 });
    expect((await markPacked(db, order.number)).ok).toBe(false);
    await pay(order);
    expect((await markShipped(db, order.number, parcel)).ok).toBe(false);
    expect((await markPacked(db, order.number)).ok).toBe(true);
    expect((await undoPacked(db, order.number)).ok).toBe(true);
    expect((await markPacked(db, order.number)).ok).toBe(true);
    expect((await markShipped(db, order.number, parcel)).ok).toBe(true);
    expect((await undoPacked(db, order.number)).ok).toBe(false);
    expect((await markShipped(db, order.number, parcel)).ok).toBe(false);
    expect(await kinds(order)).toEqual(['customer_paid', 'shop_paid', 'customer_shipped']);
  });

  it('packs a short order once the count is corrected', async () => {
    await stockUp(db, 3);
    const late = await place(db, 3, { now: T0 });
    await pay(await place(db, 3, { now: after(31) }), after(32));
    await pay(late, after(33));
    expect(await setStock(db, pack.id, 5, 0)).toBe(true);
    expect((await markPacked(db, late.number)).ok).toBe(true);
    expect(await onHand(db)).toBe(2);
  });
});

describe('the stock count', () => {
  it('shows what is held and refuses to write over a sale', async () => {
    await stockUp(db, 10);
    const order = await place(db, 3, { now: T0 });
    expect(await listStock(db, after(1))).toMatchObject([{ on_hand: 10, held: 3, counted_at: null }]);
    await pay(order);
    expect(await setStock(db, pack.id, 12, 10)).toBe(false);
    expect(await onHand(db)).toBe(7);
    expect(await setStock(db, pack.id, 12, 7)).toBe(true);
  });
});
