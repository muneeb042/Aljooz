import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { products } from '@/content/products';
import { computeTotals } from '@/lib/cart/totals';
import { resolveCartLines } from '@/lib/cart/resolve';
import { createDb, type Db } from '@/lib/db';
import { placeOrder, setProviderOrder, type PlaceOrderInput } from '@/lib/orders/store';
import type { SavedOrder } from '@/lib/orders/types';

const schema = readFileSync('db/schema.sql', 'utf8');

/**
 * A database for one test file. In-process by default. With TEST_DATABASE_URL
 * it is a real server, which is the only way to have two buyers at once.
 */
export async function testDb(): Promise<{ db: Db; reset: () => Promise<void> }> {
  const wipe = 'truncate stock, orders, order_lines, emails, login_codes, admin_sessions';
  const url = process.env.TEST_DATABASE_URL;
  if (url) {
    const db = createDb(url);
    await db.query(schema);
    return { db, reset: async () => void (await db.query(wipe)) };
  }
  const lite = new PGlite();
  await lite.exec(schema);
  return {
    db: {
      query: async <T>(sql: string, params?: unknown[]) => (await lite.query<T>(sql, params)).rows,
      tx: (work) =>
        lite.transaction((inner) =>
          work({
            query: async <T>(sql: string, params?: unknown[]) =>
              (await inner.query<T>(sql, params)).rows,
          }),
        ),
    },
    reset: async () => void (await lite.exec(wipe)),
  };
}

export const walnut = products.find((product) => product.slug === 'kashmiri-walnut-kernels')!;
export const pack = walnut.variants[0];

export const customer = {
  fullName: 'Ayesha Khan',
  phone: '9812345678',
  email: 'ayesha@example.com',
  address1: '12 Boulevard Road',
  city: 'Srinagar',
  state: 'Jammu and Kashmir',
  pincode: '190001',
  paymentMethod: 'upi',
} as const;

export function orderInput(quantity: number, extra: Partial<PlaceOrderInput> = {}): PlaceOrderInput {
  const lines = resolveCartLines(products, [
    { key: 'k', productId: walnut.id, variantId: pack.id, quantity },
  ]);
  return { lines, totals: computeTotals(lines), customer, mode: 'test', ...extra };
}

/** Sets the count before anything else has written one. */
export async function stockUp(db: Db, count: number) {
  await db.query(
    `insert into stock (variant_id, on_hand) values ($1, $2)
     on conflict (variant_id) do update set on_hand = excluded.on_hand`,
    [pack.id, count],
  );
}

export async function onHand(db: Db): Promise<number> {
  const [row] = await db.query<{ on_hand: number }>(
    'select on_hand from stock where variant_id = $1',
    [pack.id],
  );
  return row.on_hand;
}

/** Places an order that must succeed, with a provider order to pay against. */
export async function place(db: Db, quantity: number, extra: Partial<PlaceOrderInput> = {}): Promise<SavedOrder> {
  const result = await placeOrder(db, orderInput(quantity, extra));
  if (!result.ok) throw new Error(`short: ${JSON.stringify(result.short)}`);
  const providerOrderId = `order_${result.order.number}`;
  await setProviderOrder(db, result.order.id, providerOrderId);
  return { ...result.order, provider_order_id: providerOrderId };
}
