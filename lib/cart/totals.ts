import type { CartLineView, CartTotals, Coupon } from '@/lib/commerce/types';
import { FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_RATE } from '@/content/pricing';

export { FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_RATE };

const EMPTY: CartTotals = { subtotal: 0, shipping: 0, discount: 0, total: 0, itemCount: 0 };

export function couponDiscount(coupon: Coupon | null, subtotal: number): number {
  if (!coupon) return 0;
  if (coupon.minSubtotal !== undefined && subtotal < coupon.minSubtotal) return 0;
  const raw = coupon.type === 'percent' ? (subtotal * coupon.value) / 100 : coupon.value;
  return Math.min(Math.round(raw), subtotal);
}

export function computeTotals(
  lines: CartLineView[],
  options: { discount?: number } = {},
): CartTotals {
  if (lines.length === 0) return EMPTY;

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const discount = Math.min(Math.max(Math.round(options.discount ?? 0), 0), subtotal);
  const discounted = subtotal - discount;
  const shipping = discounted >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_RATE;

  return {
    subtotal,
    shipping,
    discount,
    total: discounted + shipping,
    itemCount,
  };
}

/** How much more the customer must spend to reach free shipping, or null. */
export function amountToFreeShipping(subtotal: number): number | null {
  const gap = FREE_SHIPPING_THRESHOLD - subtotal;
  return gap > 0 ? gap : null;
}
