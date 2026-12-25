import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveCartLines } from '@/lib/cart/resolve';
import { computeTotals } from '@/lib/cart/totals';
import { getCheckoutMode, missingForLive } from '@/lib/payments/provider';
import { demoOrderId } from '@/lib/payments/demo';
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

describe('checkout mode', () => {
  const set = (keyId: string, secret = 'secret') => {
    vi.stubEnv('RAZORPAY_KEY_ID', keyId);
    vi.stubEnv('RAZORPAY_KEY_SECRET', secret);
  };
  const trial = () => {
    vi.stubEnv('PAYMENTS_MODE', 'test');
    vi.stubEnv('DATABASE_URL', 'postgres://unused');
    vi.stubEnv('VERCEL_ENV', 'preview');
  };
  beforeEach(() => {
    set('', '');
    vi.stubEnv('PAYMENTS_MODE', '');
  });
  afterEach(() => vi.unstubAllEnvs());

  it('is a demo until both keys are present', () => {
    expect(getCheckoutMode()).toBe('demo');
    set('rzp_test_x', '');
    expect(getCheckoutMode()).toBe('demo');
  });

  it('closes a public store that has keys before it is ready for them', () => {
    set('rzp_live_x');
    expect(getCheckoutMode()).toBe('closed');
    set('rzp_test_x');
    expect(getCheckoutMode()).toBe('closed');
  });

  it('takes test keys on a trial copy, and refuses a key that moves money', () => {
    trial();
    expect(getCheckoutMode()).toBe('test');
    set('rzp_test_x');
    expect(getCheckoutMode()).toBe('test');
    set('rzp_live_x');
    expect(getCheckoutMode()).toBe('closed');
  });

  const readyForLive = () => {
    set('rzp_live_x');
    vi.stubEnv('PAYMENTS_MODE', 'live');
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('DATABASE_URL', 'postgres://unused');
    vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', 'secret');
    vi.stubEnv('RESEND_API_KEY', 'key');
    vi.stubEnv('ORDER_ADMIN_EMAILS', 'shop@example.com');
  };

  it('takes real money only once it is opened, with live keys', () => {
    readyForLive();
    expect(getCheckoutMode()).toBe('live');
    vi.stubEnv('PAYMENTS_MODE', '');
    expect(getCheckoutMode()).toBe('closed');
    vi.stubEnv('PAYMENTS_MODE', 'live');
    set('rzp_test_x');
    expect(getCheckoutMode()).toBe('closed');
  });

  it.each(['DATABASE_URL', 'RAZORPAY_WEBHOOK_SECRET', 'RESEND_API_KEY', 'ORDER_ADMIN_EMAILS'])(
    'stays closed without %s, which a paid order needs',
    (name) => {
      readyForLive();
      vi.stubEnv(name, '');
      expect(getCheckoutMode()).toBe('closed');
      expect(missingForLive()).toEqual([name]);
    },
  );

  it('shows the site to search engines only while it takes real money', async () => {
    vi.resetModules();
    expect((await import('@/lib/seo/site')).IS_INDEXABLE).toBe(false);
    readyForLive();
    vi.resetModules();
    expect((await import('@/lib/seo/site')).IS_INDEXABLE).toBe(true);
  });

  it('marks a demo order unmistakably, and never gives two the same id', () => {
    expect(demoOrderId()).toMatch(/^demo_/);
    expect(demoOrderId()).not.toBe(demoOrderId());
  });
});
