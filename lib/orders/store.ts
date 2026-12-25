import { randomBytes } from 'node:crypto';
import type { CartLineView, CartTotals } from '@/lib/commerce/types';
import type { CheckoutInput } from '@/lib/validation/checkout';
import type { Db, Queryable } from '@/lib/db';
import { formatINR } from '@/lib/utils/format';
import { HOLD_MINUTES } from './config';
import type { EmailKind, SavedEmail, SavedLine, SavedOrder } from './types';

/* ---------------------------------------------------------------------------
 * Saved orders and the stock they hold.
 *
 * An unpaid order holds its packs for thirty minutes. The hold is only a time
 * on the order, so it ends by itself and nothing has to tidy up after it.
 * `stock.on_hand` goes down when a payment is confirmed.
 *
 * Payment messages can repeat, arrive late or arrive in the wrong order, so
 * every change here locks the order, looks at where it stands and then decides.
 * Order rows are always locked before stock rows, and stock rows in one fixed
 * order, so two changes can wait for each other but never deadlock.
 * ------------------------------------------------------------------------- */

const holdUntil = (now: Date) => new Date(now.getTime() + HOLD_MINUTES * 60_000);

interface Wanted {
  variant_id: string;
  quantity: number;
}

export interface Shortage {
  variantId: string;
  available: number;
}

class OutOfStock extends Error {
  constructor(readonly short: Shortage[]) {
    super('out of stock');
  }
}

/** Locks the packs an order needs and says which there are too few of. */
async function findShortages(
  q: Queryable,
  wanted: Wanted[],
  now: Date,
  exceptOrder: string | null,
): Promise<Shortage[]> {
  const ids = wanted.map((line) => line.variant_id);
  const stock = await q.query<{ variant_id: string; on_hand: number }>(
    'select variant_id, on_hand from stock where variant_id = any($1::text[]) order by variant_id for update',
    [ids],
  );
  // A statement of its own, after the lock: it sees whatever the previous
  // holder of the lock committed.
  const holds = await q.query<{ variant_id: string; held: number }>(
    `select l.variant_id, sum(l.quantity)::int as held
       from order_lines l join orders o on o.id = l.order_id
      where l.variant_id = any($1::text[]) and o.status = 'awaiting'
        and o.hold_expires_at > $2 and o.id is distinct from $3::bigint
      group by l.variant_id`,
    [ids, now, exceptOrder],
  );
  const onHand = new Map(stock.map((row) => [row.variant_id, row.on_hand]));
  const held = new Map(holds.map((row) => [row.variant_id, row.held]));

  return wanted
    .map((line) => ({
      variantId: line.variant_id,
      quantity: line.quantity,
      available: Math.max(0, (onHand.get(line.variant_id) ?? 0) - (held.get(line.variant_id) ?? 0)),
    }))
    .filter((line) => line.available < line.quantity)
    .map(({ variantId, available }) => ({ variantId, available }));
}

async function moveStock(q: Queryable, lines: Wanted[], direction: 1 | -1) {
  for (const line of [...lines].sort((a, b) => (a.variant_id < b.variant_id ? -1 : 1))) {
    await q.query('update stock set on_hand = on_hand + $2 where variant_id = $1', [
      line.variant_id,
      line.quantity * direction,
    ]);
  }
}

async function withLines(q: Queryable, rows: Omit<SavedOrder, 'lines'>[]): Promise<SavedOrder[]> {
  if (rows.length === 0) return [];
  const lines = await q.query<SavedLine & { order_id: string }>(
    'select * from order_lines where order_id = any($1::bigint[]) order by name, label',
    [rows.map((row) => row.id)],
  );
  return rows.map((row) => ({
    ...row,
    lines: lines.filter((line) => String(line.order_id) === String(row.id)),
  }));
}

type Finder = 'id' | 'number' | 'token' | 'provider_order_id' | 'idempotency_key';

async function find(q: Queryable, by: Finder, value: string, lock = false): Promise<SavedOrder | null> {
  const rows = await q.query<Omit<SavedOrder, 'lines'>>(
    `select * from orders where ${by} = $1${lock ? ' for update' : ''}`,
    [value],
  );
  return (await withLines(q, rows))[0] ?? null;
}

export const getOrder = (db: Queryable, by: Finder, value: string) => find(db, by, value);

/** Catalogue counts stand in until someone types a real one. */
export async function ensureStock(q: Queryable, counts: { variantId: string; inventory: number }[]) {
  const rows = [...counts].sort((a, b) => (a.variantId < b.variantId ? -1 : 1));
  await q.query(
    `insert into stock (variant_id, on_hand)
     select * from unnest($1::text[], $2::int[]) on conflict do nothing`,
    [rows.map((row) => row.variantId), rows.map((row) => row.inventory)],
  );
}

export interface PlaceOrderInput {
  lines: CartLineView[];
  totals: CartTotals;
  customer: CheckoutInput;
  mode: 'test' | 'live';
  idempotencyKey?: string;
  /** The unpaid order this browser left behind, whose packs it may have back. */
  replacesToken?: string;
  now?: Date;
}

export type PlaceOrderResult =
  | { ok: true; order: SavedOrder }
  | { ok: false; short: Shortage[] };

export async function placeOrder(db: Db, input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const { lines, totals, customer, now = new Date() } = input;
  const key = input.idempotencyKey ?? randomBytes(16).toString('hex');

  await ensureStock(
    db,
    lines.map((line) => ({ variantId: line.variantId, inventory: line.variant.inventory })),
  );

  try {
    return await db.tx(async (q) => {
      if (input.replacesToken) {
        await q.query(
          `update orders set hold_expires_at = $2
            where token = $1 and status = 'awaiting' and hold_expires_at > $2
              and idempotency_key is distinct from $3`,
          [input.replacesToken, now, key],
        );
      }

      const short = await findShortages(
        q,
        lines.map((line) => ({ variant_id: line.variantId, quantity: line.quantity })),
        now,
        null,
      );
      // Looked for under the stock lock. A repeated request waits for the first
      // to finish and then finds its order, rather than finding its own hold.
      const existing = await find(q, 'idempotency_key', key);
      if (existing) return { ok: true, order: existing } as const;
      if (short.length > 0) throw new OutOfStock(short);

      const [row] = await q.query<Omit<SavedOrder, 'lines'>>(
        `insert into orders (token, idempotency_key, mode, full_name, phone, email, address1,
           address2, city, state, pincode, notes, payment_method, subtotal, discount, shipping,
           total, hold_expires_at, created_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
         returning *`,
        [
          randomBytes(24).toString('base64url'),
          key,
          input.mode,
          customer.fullName,
          customer.phone,
          customer.email,
          customer.address1,
          customer.address2 || null,
          customer.city,
          customer.state,
          customer.pincode,
          customer.notes || null,
          customer.paymentMethod,
          totals.subtotal,
          totals.discount,
          totals.shipping,
          totals.total,
          holdUntil(now),
          now,
        ],
      );

      for (const line of lines) {
        await q.query('insert into order_lines values ($1,$2,$3,$4,$5,$6,$7,$8)', [
          row.id,
          line.variantId,
          line.productId,
          line.product.name,
          line.variant.label,
          line.variant.price,
          line.quantity,
          line.lineTotal,
        ]);
      }
      return { ok: true, order: (await withLines(q, [row]))[0] } as const;
    });
  } catch (error) {
    if (error instanceof OutOfStock) return { ok: false, short: error.short };
    throw error;
  }
}

/** Never replaces one: a payment against the old one could then not be matched. */
export async function setProviderOrder(
  db: Queryable,
  id: string,
  providerOrderId: string,
): Promise<boolean> {
  const rows = await db.query(
    `update orders set provider_order_id = $2
      where id = $1 and provider_order_id is null returning id`,
    [id, providerOrderId],
  );
  return rows.length > 0;
}

/**
 * Before a payment starts: makes sure the packs are held for long enough to pay,
 * taking them again if the hold has run out and they are still there.
 */
export async function renewHold(db: Db, token: string, now = new Date()): Promise<boolean> {
  return db.tx(async (q) => {
    const order = await find(q, 'token', token, true);
    if (!order || order.status !== 'awaiting') return false;
    if (order.hold_expires_at.getTime() - now.getTime() > (HOLD_MINUTES / 2) * 60_000) return true;
    if ((await findShortages(q, order.lines, now, order.id)).length > 0) return false;
    await q.query('update orders set hold_expires_at = $2 where id = $1', [order.id, holdUntil(now)]);
    return true;
  });
}

async function queueEmail(q: Queryable, orderId: string, kind: EmailKind, amount: number | null = null) {
  await q.query(
    `insert into emails (order_id, kind, dedupe, amount) values ($1, $2, $3, $4)
     on conflict (order_id, dedupe) do nothing`,
    [orderId, kind, amount === null ? kind : `${kind}:${amount}`, amount],
  );
}

export type PaymentOutcome = 'paid' | 'already-recorded' | 'needs-attention' | 'unknown-order';

/**
 * A payment the provider has confirmed. Safe to call any number of times.
 *
 * The money has already moved, so this never refuses: whatever does not add up
 * is recorded and put in front of a person.
 */
export async function recordPaid(
  db: Db,
  payment: { providerOrderId: string; paymentId: string; amount: number; now?: Date },
): Promise<PaymentOutcome> {
  const now = payment.now ?? new Date();
  return db.tx(async (q) => {
    const order = await find(q, 'provider_order_id', payment.providerOrderId, true);
    if (!order) return 'unknown-order';

    const flag = async (words: string) => {
      await q.query('update orders set attention = $2 where id = $1', [order.id, words]);
      return 'needs-attention' as const;
    };

    if (order.payment_id === payment.paymentId) return 'already-recorded';
    if (order.payment_id) {
      return flag(`Paid twice. Refund the second payment, ${payment.paymentId}, in Razorpay.`);
    }
    if (order.status === 'refunded') {
      // The refund's message overtook the payment's.
      await q.query('update orders set payment_id = $2, paid_at = $3 where id = $1', [
        order.id,
        payment.paymentId,
        now,
      ]);
      return 'already-recorded';
    }
    if (payment.amount !== order.total) {
      return flag(
        `${formatINR(payment.amount)} was paid (${payment.paymentId}), but the order is for ${formatINR(order.total)}. Check it in Razorpay before packing.`,
      );
    }

    const short = (await findShortages(q, order.lines, now, order.id)).length > 0;
    if (!short) await moveStock(q, order.lines, -1);
    await q.query(
      `update orders set status = 'paid', payment_id = $2, paid_at = $3, stock_taken = $4,
         stock_short = $5, attention = null where id = $1`,
      [order.id, payment.paymentId, now, !short, short],
    );
    await queueEmail(q, order.id, 'customer_paid');
    await queueEmail(q, order.id, 'shop_paid');
    return 'paid';
  });
}

/** A failed try changes nothing: the packs stay held so the customer can try again. */
export async function recordPaymentFailed(db: Queryable, providerOrderId: string, now = new Date()) {
  await db.query(
    `update orders set payment_failed_at = coalesce(payment_failed_at, $2)
      where provider_order_id = $1 and status = 'awaiting'`,
    [providerOrderId, now],
  );
}

/**
 * A refund the provider has confirmed. `refundedTotal` is everything refunded
 * on the order so far, which is what makes a repeated message harmless.
 */
export async function recordRefund(
  db: Db,
  refund: { providerOrderId: string; paymentId: string; refundedTotal: number; now?: Date },
): Promise<boolean> {
  const now = refund.now ?? new Date();
  return db.tx(async (q) => {
    const order = await find(q, 'provider_order_id', refund.providerOrderId, true);
    if (!order || refund.refundedTotal <= order.refunded_amount) return false;

    if (order.payment_id && order.payment_id !== refund.paymentId) {
      // The second of two payments going back. The order itself still stands.
      if (order.attention?.includes(refund.paymentId)) {
        await q.query('update orders set attention = null where id = $1', [order.id]);
      }
      return false;
    }

    const full = refund.refundedTotal >= order.total;
    // Packs that never left go back on the shelf.
    const restock = full && order.stock_taken && order.status !== 'shipped';
    if (restock) await moveStock(q, order.lines, 1);
    await q.query(
      `update orders set refunded_amount = $2, refunded_at = $3,
         status = case when $4 then 'refunded' else status end,
         stock_taken = stock_taken and not $5,
         stock_short = stock_short and not $4,
         attention = case when $4 then null else attention end
       where id = $1`,
      [order.id, refund.refundedTotal, now, full, restock],
    );
    await queueEmail(q, order.id, 'customer_refunded', refund.refundedTotal);
    return true;
  });
}

export type StepResult = { ok: true } | { ok: false; error: string };

const MOVED_ON: StepResult = {
  ok: false,
  error: 'This order has changed since you opened it. Check it below and try again.',
};

export async function markPacked(db: Db, number: string, now = new Date()): Promise<StepResult> {
  return db.tx(async (q) => {
    const order = await find(q, 'number', number, true);
    if (!order || order.status !== 'paid') return MOVED_ON;
    if (!order.stock_taken) {
      if ((await findShortages(q, order.lines, now, order.id)).length > 0) {
        return {
          ok: false,
          error: 'There is not enough stock for this order. Correct the stock count, or refund it.',
        };
      }
      await moveStock(q, order.lines, -1);
    }
    await q.query(
      `update orders set status = 'packed', packed_at = $2, stock_taken = true, stock_short = false
        where id = $1`,
      [order.id, now],
    );
    return { ok: true };
  });
}

export async function undoPacked(db: Queryable, number: string): Promise<StepResult> {
  const rows = await db.query(
    `update orders set status = 'paid', packed_at = null
      where number = $1 and status = 'packed' returning id`,
    [number],
  );
  return rows.length > 0 ? { ok: true } : MOVED_ON;
}

export async function markShipped(
  db: Db,
  number: string,
  parcel: { courier: string; trackingNumber: string },
  now = new Date(),
): Promise<StepResult> {
  return db.tx(async (q) => {
    const order = await find(q, 'number', number, true);
    if (!order || order.status !== 'packed') return MOVED_ON;
    await q.query(
      `update orders set status = 'shipped', shipped_at = $2, courier = $3, tracking_number = $4
        where id = $1`,
      [order.id, now, parcel.courier, parcel.trackingNumber],
    );
    await queueEmail(q, order.id, 'customer_shipped');
    return { ok: true };
  });
}

export async function clearAttention(db: Queryable, number: string) {
  await db.query('update orders set attention = null where number = $1', [number]);
}

export const ORDER_VIEWS = {
  pack: { label: 'To pack', where: "(status = 'paid' or attention is not null)" },
  ship: { label: 'To ship', where: "status = 'packed'" },
  shipped: { label: 'Shipped', where: "status = 'shipped'" },
  unpaid: { label: 'Not paid', where: "status = 'awaiting'" },
  all: { label: 'All', where: 'true' },
} as const;

/** Recent unpaid orders that someone may have paid without the store hearing. */
export async function listUnsettled(db: Queryable, now = new Date()): Promise<SavedOrder[]> {
  const rows = await db.query<Omit<SavedOrder, 'lines'>>(
    `select * from orders where status = 'awaiting' and provider_order_id is not null
        and created_at > $1 order by created_at desc limit 8`,
    [new Date(now.getTime() - 3 * 24 * 60 * 60_000)],
  );
  return withLines(db, rows);
}

export type OrderView = keyof typeof ORDER_VIEWS;
export const PAGE_SIZE = 50;

export async function listOrders(db: Queryable, view: OrderView, page = 1): Promise<SavedOrder[]> {
  const rows = await db.query<Omit<SavedOrder, 'lines'>>(
    `select * from orders where ${ORDER_VIEWS[view].where}
      order by created_at desc, id desc limit $1 offset $2`,
    [PAGE_SIZE + 1, (page - 1) * PAGE_SIZE],
  );
  return withLines(db, rows);
}

export async function countToDo(db: Queryable): Promise<{ pack: number; ship: number }> {
  const [row] = await db.query<{ pack: number; ship: number }>(
    `select count(*) filter (where ${ORDER_VIEWS.pack.where})::int as pack,
            count(*) filter (where ${ORDER_VIEWS.ship.where})::int as ship from orders`,
  );
  return row;
}

export interface StockRow {
  variant_id: string;
  on_hand: number;
  held: number;
  counted_at: Date | null;
}

export async function listStock(db: Queryable, now = new Date()): Promise<StockRow[]> {
  return db.query<StockRow>(
    `select s.variant_id, s.on_hand, s.counted_at, coalesce(sum(l.quantity), 0)::int as held
       from stock s
       left join (select ol.variant_id, ol.quantity from order_lines ol
                    join orders o on o.id = ol.order_id
                   where o.status = 'awaiting' and o.hold_expires_at > $1) l
         on l.variant_id = s.variant_id
      group by s.variant_id`,
    [now],
  );
}

/**
 * Saves a count, unless an order changed it after the page was opened. Writing
 * the typed number over that would put sold packs back on sale.
 */
export async function setStock(
  db: Queryable,
  variantId: string,
  count: number,
  seen: number,
  now = new Date(),
): Promise<boolean> {
  const rows = await db.query(
    `update stock set on_hand = $2, counted_at = $4
      where variant_id = $1 and on_hand = $3 returning variant_id`,
    [variantId, count, seen, now],
  );
  return rows.length > 0;
}

export async function listEmails(db: Queryable, orderId: string): Promise<SavedEmail[]> {
  return db.query<SavedEmail>('select * from emails where order_id = $1 order by id', [orderId]);
}
