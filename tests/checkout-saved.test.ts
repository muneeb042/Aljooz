// @vitest-environment node
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/checkout/route';
import { overrideDb, type Db } from '@/lib/db';
import { getOrder, listOrders } from '@/lib/orders/store';
import { resetRateLimits } from '@/lib/server/rate-limit';
import { customer, pack, stockUp, testDb, walnut } from './helpers.orders';

const jar = new Map<string, string>();
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
  }),
}));

let db: Db;
let reset: () => Promise<void>;

beforeAll(async () => {
  ({ db, reset } = await testDb());
}, 30_000);

beforeEach(async () => {
  await reset();
  jar.clear();
  resetRateLimits();
  overrideDb(db);
  vi.stubEnv('PAYMENTS_MODE', 'test');
  vi.stubEnv('DATABASE_URL', 'postgres://unused');
  vi.stubEnv('VERCEL_ENV', 'preview');
});

afterEach(() => {
  overrideDb(null);
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const send = (quantity: number) =>
  POST(
    new Request('http://localhost/api/checkout', {
      method: 'POST',
      body: JSON.stringify({
        customer,
        lines: [{ productId: walnut.id, variantId: pack.id, quantity, price: 1 }],
      }),
    }),
  );

it('saves the order at the catalogue price and says where to pay', async () => {
  const { next } = await (await send(3)).json();
  const order = await getOrder(db, 'token', next.split('/').pop());
  expect(order).toMatchObject({ status: 'awaiting', subtotal: pack.price * 3, mode: 'test' });
  expect(order?.provider_order_id).toBeTruthy();
});

it('checks counted stock, and names what ran out', async () => {
  await stockUp(db, 3);
  await send(3);
  jar.clear();
  const response = await send(3);
  expect(response.status).toBe(409);
  expect((await response.json()).error).toContain(`${walnut.name} (${pack.label}): sold out`);
});

it('lets the same browser order again without competing with itself', async () => {
  await stockUp(db, 3);
  await send(3);
  expect((await send(3)).status).toBe(200);
});

it('says nothing was charged when the database is down, and logs no details', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  overrideDb({ query: () => Promise.reject(new Error('down')), tx: () => Promise.reject(new Error('down')) });
  const response = await send(3);
  expect(response.status).toBe(502);
  expect((await response.json()).error).toContain('Nothing has been charged');
  expect(JSON.stringify(log.mock.calls)).not.toContain(customer.email);
});

it('saves nothing in the demo the public site runs', async () => {
  vi.stubEnv('PAYMENTS_MODE', '');
  expect((await (await send(3)).json()).order.mode).toBe('demo');
  expect(await listOrders(db, 'all')).toEqual([]);
});
