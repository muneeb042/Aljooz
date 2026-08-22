import type { CartTotals } from '@/lib/commerce/types';
import { formatINR } from '@/lib/utils/format';
import { amountToFreeShipping, FREE_SHIPPING_THRESHOLD } from '@/lib/cart/totals';
import { IS_DEMO_PRICING } from '@/content/pricing';
import { cn } from '@/lib/utils/cn';

/**
 * The order total, shown identically on the cart page and at checkout so the
 * figure never appears to change between them.
 */
export function CartSummary({
  totals,
  children,
  className,
}: {
  totals: CartTotals;
  /** The call to action, which differs between the cart and checkout. */
  children?: React.ReactNode;
  className?: string;
}) {
  const gap = amountToFreeShipping(totals.subtotal);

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
          <dt className="text-muted">Shipping</dt>
          <dd className="tabular-nums text-ink">
            {totals.shipping === 0 ? 'Free' : formatINR(totals.shipping)}
          </dd>
        </div>

        <div className="flex justify-between gap-4 border-t border-line pt-3 text-base">
          <dt className="text-ink">Total</dt>
          <dd className="font-display text-xl tabular-nums text-ink">
            {formatINR(totals.total)}
          </dd>
        </div>
      </dl>

      <p className="mt-2 text-xs text-muted">Inclusive of all taxes.</p>

      {gap !== null ? (
        <p className="mt-4 bg-paper px-3 py-2 text-xs text-muted">
          Add {formatINR(gap)} more to reach free shipping at{' '}
          {formatINR(FREE_SHIPPING_THRESHOLD)}.
        </p>
      ) : null}

      {IS_DEMO_PRICING ? (
        <p className="mt-4 border border-gold/40 bg-gold/5 px-3 py-2 text-xs leading-relaxed text-muted">
          Demo pricing — these are placeholder prices, not AL-JOOZ&apos;s real price list.
        </p>
      ) : null}

      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}
