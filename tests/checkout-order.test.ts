import { describe, it, expect, vi } from 'vitest';
import { resolveCartLines } from '@/lib/cart/resolve';
import { computeTotals } from '@/lib/cart/totals';
import { getCheckoutMode, getPaymentProvider } from '@/lib/payments/provider';
import { demoProvider } from '@/lib/payments/demo';
import { products } from '@/content/products';
import { lineKey } from '@/lib/cart/reducer';

const saffron = products.find((p) => p.slug === 'kashmiri-saffron')!;
const walnut = products.find((p) => p.slug === 'kashmiri-walnut-kernels')!;

const line = (productId: string, variantId: string, quantity: number) => ({
  key: lineKey(productId, variantId),
  productId,
  variantId,
  quantity,
});

describe('resolveCartLines', () => {
  it('prices each line from the catalogue, not from whatever was sent', () => {
    const [resolved] = resolveCartLines(products, [line(saffron.id, saffron.variants[1].id, 3)]);
    expect(resolved.variant.id).toBe(saffron.variants[1].id);
    expect(resolved.lineTotal).toBe(saffron.variants[1].price * 3);
  });

  it('drops a line whose product no longer exists', () => {
    expect(resolveCartLines(products, [line('ghost', 'ghost-v1', 1)])).toEqual([]);
  });

  it('drops a line whose size no longer exists', () => {
    expect(resolveCartLines(products, [line(saffron.id, 'saffron-v99', 1)])).toEqual([]);
  });

  it('keeps two sizes of one product as two separate lines', () => {
    const resolved = resolveCartLines(products, [
      line(walnut.id, walnut.variants[0].id, 1),
      line(walnut.id, walnut.variants[1].id, 1),
    ]);
    expect(resolved).toHaveLength(2);
    expect(resolved[0].variant.id).not.toBe(resolved[1].variant.id);
  });

  it('totals to the same figure the cart shows', () => {
    const resolved = resolveCartLines(products, [
      line(saffron.id, saffron.variants[0].id, 1),
      line(walnut.id, walnut.variants[0].id, 2),
    ]);
    const totals = computeTotals(resolved);
    expect(totals.subtotal).toBe(saffron.variants[0].price + walnut.variants[0].price * 2);
    expect(totals.itemCount).toBe(3);
  });
});

describe('payment provider', () => {
  it('falls back to the demo provider when no Razorpay keys are configured', () => {
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    expect(getPaymentProvider().mode).toBe('demo');
  });

  it('selects the live provider only when both keys are present', () => {
    process.env.RAZORPAY_KEY_ID = 'rzp_test_x';
    expect(getPaymentProvider().mode).toBe('demo');

    process.env.RAZORPAY_KEY_SECRET = 'secret';
    expect(getPaymentProvider().mode).toBe('live');

    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
  });

  it('closes checkout when keys are set but payment cannot be verified', () => {
    vi.stubEnv('RAZORPAY_KEY_ID', '');
    vi.stubEnv('RAZORPAY_KEY_SECRET', '');
    expect(getCheckoutMode()).toBe('demo');
    vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_test_x');
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'secret');
    expect(getCheckoutMode()).toBe('closed');
    vi.unstubAllEnvs();
  });

  it('marks a demo order id unmistakably, so it can never read as a real one', async () => {
    const order = await demoProvider.createOrder({
      amount: 1000,
      currency: 'INR',
      receipt: 'AJ-TEST',
    });
    expect(order.mode).toBe('demo');
    expect(order.orderId).toMatch(/^demo_/i);
  });

  it('gives two orders different ids', async () => {
    const input = { amount: 1000, currency: 'INR' as const, receipt: 'AJ-TEST' };
    const [a, b] = await Promise.all([
      demoProvider.createOrder(input),
      demoProvider.createOrder(input),
    ]);
    expect(a.orderId).not.toBe(b.orderId);
  });
});
