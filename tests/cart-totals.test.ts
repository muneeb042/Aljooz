import { describe, it, expect } from 'vitest';
import type { CartLineView, Product, Variant } from '@/lib/commerce/types';
import {
  computeTotals,
  couponDiscount,
  amountToFreeShipping,
  FREE_SHIPPING_THRESHOLD,
  FLAT_SHIPPING_RATE,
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

const BELOW = Math.floor(FREE_SHIPPING_THRESHOLD / 4);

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

  it('charges flat shipping below the free threshold', () => {
    expect(computeTotals([line(BELOW, 1, 1)]).shipping).toBe(FLAT_SHIPPING_RATE);
  });

  it('gives free shipping at the threshold', () => {
    expect(computeTotals([line(FREE_SHIPPING_THRESHOLD, 1, 1)]).shipping).toBe(0);
  });

  it('subtracts a discount before deciding on shipping', () => {
    const totals = computeTotals([line(FREE_SHIPPING_THRESHOLD, 1, 1)], { discount: 100 });
    expect(totals.discount).toBe(100);
    expect(totals.shipping).toBe(FLAT_SHIPPING_RATE);
  });

  it('never lets a discount exceed the subtotal', () => {
    const totals = computeTotals([line(BELOW, 1, 1)], { discount: 999_999 });
    expect(totals.discount).toBe(BELOW);
    expect(totals.total).toBe(FLAT_SHIPPING_RATE);
  });

  it('ignores a negative discount', () => {
    expect(computeTotals([line(BELOW, 1, 1)], { discount: -50 }).discount).toBe(0);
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

describe('amountToFreeShipping', () => {
  it('reports the gap while one remains', () => {
    expect(amountToFreeShipping(FREE_SHIPPING_THRESHOLD - 200)).toBe(200);
  });

  it('is null once the threshold is met', () => {
    expect(amountToFreeShipping(FREE_SHIPPING_THRESHOLD)).toBeNull();
  });
});
