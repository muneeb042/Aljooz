import type { CartTotals } from '@/lib/commerce/types';
import { formatINR } from '@/lib/utils/format';
import { amountToMinimumOrder, meetsMinimumOrder, MINIMUM_ORDER_VALUE } from '@/lib/cart/totals';
import { cn } from '@/lib/utils/cn';

/**
 * The order total, shown identically on the cart page and at checkout so the
 * figure never appears to change between them.
 */
export function CartSummary({
  totals,
  provisionalPricing = false,
  children,
  className,
}: {
  totals: CartTotals;
  /** True when a line in this cart carries a price AL-JOOZ has not confirmed. */
  provisionalPricing?: boolean;
  /** The call to action, which differs between the cart and checkout. */
  children?: React.ReactNode;
  className?: string;
}) {
  const shortfall = amountToMinimumOrder(totals.subtotal - totals.discount);
  const belowMinimum = totals.itemCount > 0 && !meetsMinimumOrder(totals);

  return (
    <div className={cn('border border-line bg-paper-deep/40 p-6', className)}>
      <h2 className="font-display text-xl text-ink">Order summary</h2>

      <dl className="mt-5 space-y-2.5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">
            Subtotal{' '}
            <span className="text-xs">
              ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
            </span>
          </dt>
          <dd className="tabular-nums text-ink">{formatINR(totals.subtotal)}</dd>
        </div>

        {totals.discount > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Discount</dt>
            <dd className="tabular-nums text-chinar">−{formatINR(totals.discount)}</dd>
          </div>
        ) : null}

        <div className="flex justify-between gap-4">
          <dt className="text-muted">Delivery</dt>
          <dd className="tabular-nums text-ink">{formatINR(totals.shipping)}</dd>
        </div>

        <div className="flex justify-between gap-4 border-t border-line pt-3 text-base">
          <dt className="text-ink">Total</dt>
          <dd className="font-display text-xl tabular-nums text-ink">
            {formatINR(totals.total)}
          </dd>
        </div>
      </dl>

      <p className="mt-2 text-xs text-muted">Inclusive of all taxes.</p>

      {belowMinimum && shortfall !== null ? (
        // role="status" so the message is announced as the cart changes, not
        // only found by a customer who happens to look here.
        <p
          role="status"
          className="mt-4 border border-gold/40 bg-gold/5 px-3 py-2 text-xs leading-relaxed text-ink"
        >
          Minimum order value is {formatINR(MINIMUM_ORDER_VALUE)}. Add{' '}
          {formatINR(shortfall)} more to check out.
        </p>
      ) : null}

      {provisionalPricing ? (
        <p className="mt-4 border border-gold/40 bg-gold/5 px-3 py-2 text-xs leading-relaxed text-muted">
          One item in your cart carries a provisional price that AL-JOOZ has not yet confirmed.
        </p>
      ) : null}

      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}
