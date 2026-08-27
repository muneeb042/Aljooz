import { describe, it, expect } from 'vitest';
import type { CartLineView, CartTotals, Product, Variant } from '@/lib/commerce/types';
import {
  computeTotals,
  couponDiscount,
  meetsMinimumOrder,
  amountToMinimumOrder,
  MINIMUM_ORDER_VALUE,
  DELIVERY_CHARGE,
} from '@/lib/cart/totals';

// check:prices-ignore — test fixture, never shipped.
function line(unitPrice: number, quantity: number, index: number): CartLineView {
  return {
    key: `k${index}`,
    productId: `p${index}`,
    variantId: `v${index}`,
    quantity,
    product: {} as Product,
    variant: { price: unitPrice } as Variant,
    lineTotal: unitPrice * quantity,
  };
}

const BELOW = Math.floor(MINIMUM_ORDER_VALUE / 4);

describe('computeTotals', () => {
  it('returns zeroes for an empty cart', () => {
    expect(computeTotals([])).toEqual({
      subtotal: 0,
      shipping: 0,
      discount: 0,
      total: 0,
      itemCount: 0,
    });
  });

  it('sums line totals and counts individual items', () => {
    const totals = computeTotals([line(BELOW, 2, 1), line(BELOW, 1, 2)]);
    expect(totals.subtotal).toBe(BELOW * 3);
    expect(totals.itemCount).toBe(3);
  });

  it('charges the flat delivery rate on a small order', () => {
    expect(computeTotals([line(BELOW, 1, 1)]).shipping).toBe(DELIVERY_CHARGE);
  });

  it('charges the same flat delivery rate on a large one — there is no free tier', () => {
    expect(computeTotals([line(MINIMUM_ORDER_VALUE * 10, 1, 1)]).shipping).toBe(DELIVERY_CHARGE);
  });

  it('adds delivery to the discounted subtotal', () => {
    const totals = computeTotals([line(MINIMUM_ORDER_VALUE, 1, 1)], { discount: 100 });
    expect(totals.discount).toBe(100);
    expect(totals.total).toBe(MINIMUM_ORDER_VALUE - 100 + DELIVERY_CHARGE);
  });

  it('never lets a discount exceed the subtotal', () => {
    const totals = computeTotals([line(BELOW, 1, 1)], { discount: 999_999 });
    expect(totals.discount).toBe(BELOW);
    expect(totals.total).toBe(DELIVERY_CHARGE);
  });

  it('ignores a negative discount', () => {
    expect(computeTotals([line(BELOW, 1, 1)], { discount: -50 }).discount).toBe(0);
  });
});

describe('meetsMinimumOrder', () => {
  it('rejects an empty cart', () => {
    expect(meetsMinimumOrder(computeTotals([]))).toBe(false);
  });

  it('rejects a cart below the minimum', () => {
    expect(meetsMinimumOrder(computeTotals([line(MINIMUM_ORDER_VALUE - 1, 1, 1)]))).toBe(false);
  });

  it('accepts a cart exactly at the minimum', () => {
    expect(meetsMinimumOrder(computeTotals([line(MINIMUM_ORDER_VALUE, 1, 1)]))).toBe(true);
  });

  it('does not let the delivery charge carry a cart over the line', () => {
    // Goods one rupee short, but goods + delivery comfortably past the minimum.
    const totals = computeTotals([line(MINIMUM_ORDER_VALUE - 1, 1, 1)]);
    expect(totals.total).toBeGreaterThan(MINIMUM_ORDER_VALUE);
    expect(meetsMinimumOrder(totals)).toBe(false);
  });

  it('measures the minimum after a discount, not before', () => {
    const totals = computeTotals([line(MINIMUM_ORDER_VALUE, 1, 1)], { discount: 1 });
    expect(meetsMinimumOrder(totals)).toBe(false);
  });

  it('ignores a cart whose totals were never computed', () => {
    const bogus: CartTotals = {
      subtotal: MINIMUM_ORDER_VALUE,
      shipping: 0,
      discount: 0,
      total: MINIMUM_ORDER_VALUE,
      itemCount: 0,
    };
    expect(meetsMinimumOrder(bogus)).toBe(false);
  });
});

describe('amountToMinimumOrder', () => {
  it('reports the gap while one remains', () => {
    expect(amountToMinimumOrder(MINIMUM_ORDER_VALUE - 200)).toBe(200);
  });

  it('is null once the minimum is met', () => {
    expect(amountToMinimumOrder(MINIMUM_ORDER_VALUE)).toBeNull();
  });
});

describe('couponDiscount', () => {
  it('is zero without a coupon', () => {
    expect(couponDiscount(null, 1000)).toBe(0);
  });

  it('applies a percentage', () => {
    expect(couponDiscount({ code: 'X', type: 'percent', value: 10 }, 1000)).toBe(100);
  });

  it('applies a flat amount', () => {
    expect(couponDiscount({ code: 'X', type: 'flat', value: 150 }, 1000)).toBe(150);
  });

  it('respects a minimum subtotal', () => {
    const coupon = { code: 'X', type: 'flat', value: 150, minSubtotal: 2000 } as const;
    expect(couponDiscount(coupon, 1000)).toBe(0);
    expect(couponDiscount(coupon, 2000)).toBe(150);
  });

  it('never exceeds the subtotal', () => {
    expect(couponDiscount({ code: 'X', type: 'flat', value: 5000 }, 900)).toBe(900);
  });
});
