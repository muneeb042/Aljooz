import type { CartLineView, CartTotals, Coupon } from '@/lib/commerce/types';
import { MINIMUM_ORDER_VALUE, DELIVERY_CHARGE } from '@/content/pricing';

export { MINIMUM_ORDER_VALUE, DELIVERY_CHARGE };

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

  // A flat delivery charge on every order. There is no free-shipping tier —
  // the order minimum does that job instead.
  const shipping = DELIVERY_CHARGE;

  return {
    subtotal,
    shipping,
    discount,
    total: discounted + shipping,
    itemCount,
  };
}

/**
 * Whether a cart may proceed to checkout.
 *
 * Measured on the goods total after any discount, and deliberately NOT on the
 * order total — delivery is a charge, not spend, and letting ₹99 of postage
 * carry a cart over the line would make the minimum meaningless.
 */
export function meetsMinimumOrder(totals: CartTotals): boolean {
  if (totals.itemCount === 0) return false;
  return totals.subtotal - totals.discount >= MINIMUM_ORDER_VALUE;
}

/** How much more the customer must spend to reach the minimum, or null. */
export function amountToMinimumOrder(subtotal: number): number | null {
  const gap = MINIMUM_ORDER_VALUE - subtotal;
  return gap > 0 ? gap : null;
}
