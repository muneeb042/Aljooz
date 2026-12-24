// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/checkout/route';
import { POST as subscribe } from '@/app/api/newsletter/route';
import { resetRateLimits } from '@/lib/server/rate-limit';
import { demoProvider } from '@/lib/payments/demo';
import { products } from '@/content/products';
import { DELIVERY_CHARGE } from '@/content/pricing';

const walnut = products.find((p) => p.slug === 'kashmiri-walnut-kernels')!;
const [pack] = walnut.variants;

const customer = {
  fullName: 'Ayesha Khan',
  phone: '9812345678',
  email: 'a@example.com',
  address1: '12 Boulevard Road',
  city: 'Srinagar',
  state: 'Jammu and Kashmir',
  pincode: '190001',
  paymentMethod: 'upi',
};

const line = (quantity: number) => ({ productId: walnut.id, variantId: pack.id, quantity });

function send(body: unknown, handler = POST, ip = '203.0.113.7') {
  return handler(
    new Request('http://localhost/api', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  resetRateLimits();
  vi.stubEnv('RAZORPAY_KEY_ID', '');
  vi.stubEnv('RAZORPAY_KEY_SECRET', '');
  vi.stubEnv('NEWSLETTER_ENDPOINT', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('POST /api/checkout', () => {
  it('prices the order itself and marks it as a demo', async () => {
    const response = await send({ customer, lines: [{ ...line(3), price: 1 }] });
    const { order } = await response.json();
    expect(response.status).toBe(200);
    expect(order.mode).toBe('demo');
    expect(order.totals.total).toBe(pack.price * 3 + DELIVERY_CHARGE);
  });

  it('refuses every order while live payment cannot be verified', async () => {
    vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_x');
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'secret');
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const response = await send({ customer, lines: [line(3)] });
    expect(response.status).toBe(503);
    expect((await response.json()).order).toBeUndefined();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('adds repeated lines together before checking the limit', async () => {
    const half = Math.floor(pack.inventory / 2) + 1;
    const response = await send({ customer, lines: [line(half), line(half)] });
    const payload = await response.json();
    expect(response.status).toBe(409);
    expect(payload.error).toContain(walnut.name);
    expect(payload.unavailable[0].available).toBe(pack.inventory);
  });

  it('refuses a cart with a withdrawn item instead of quietly shortening it', async () => {
    const gone = { productId: 'withdrawn', variantId: 'withdrawn-v1', quantity: 1 };
    const response = await send({ customer, lines: [line(3), gone] });
    const payload = await response.json();
    expect(response.status).toBe(409);
    expect(payload.missing).toEqual([{ productId: 'withdrawn', variantId: 'withdrawn-v1' }]);
  });

  it('holds the minimum order value', async () => {
    expect((await send({ customer, lines: [line(1)] })).status).toBe(409);
  });

  it('returns the same order when a request is repeated', async () => {
    const body = { customer, lines: [line(3)], idempotencyKey: 'attempt-0001' };
    const [first, second] = await Promise.all([send(body), send(body)]);
    expect((await first.json()).order.id).toBe((await second.json()).order.id);
  });

  it('slows a flood from one address and leaves others alone', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 12; i += 1) statuses.push((await send('{}')).status);
    expect(statuses.filter((status) => status === 429)).toHaveLength(2);
    expect((await send('{}', POST, '198.51.100.9')).status).toBe(400);
  });

  it('logs a provider failure and tells the customer only that it failed', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(demoProvider, 'createOrder').mockRejectedValue(new Error('provider detail'));
    const response = await send({ customer, lines: [line(3)] });
    expect(response.status).toBe(502);
    expect(JSON.stringify(await response.json())).not.toContain('provider detail');
    expect(log).toHaveBeenCalledOnce();
  });
});

describe('POST /api/newsletter', () => {
  it('never says yes when there is no list to join', async () => {
    const response = await send({ email: 'a@example.com' }, subscribe);
    expect(response.status).toBe(503);
  });
});
