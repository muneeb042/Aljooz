'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart/context';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { meetsMinimumOrder } from '@/lib/cart/totals';

/**
 * The full cart page.
 *
 * The cart lives in localStorage, so nothing about it is known until the client
 * has mounted. Until then this renders placeholders rather than an empty cart —
 * telling a customer with a full cart that it is empty, then correcting itself,
 * is worse than a moment of grey.
 */
export function CartView() {
  const { view, totals, setQuantity, remove, hydrated, notice } = useCart();
  const canCheckout = meetsMinimumOrder(totals);
  const provisionalPricing = view.some((line) => line.variant.isDemoPricing);

  if (!hydrated) {
    return (
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <div className="space-y-6" aria-hidden="true">
          {[0, 1].map((row) => (
            <div key={row} className="flex gap-4">
              <Skeleton className="h-30 w-24 shrink-0" />
              <div className="flex-1 space-y-3 py-1">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-3 w-1/4" />
                <Skeleton className="h-9 w-32" />
              </div>
            </div>
          ))}
        </div>
        <Skeleton className="h-64" />
        <p className="sr-only" role="status">
          Loading your cart.
        </p>
      </div>
    );
  }

  if (view.length === 0) {
    return (
      <div className="border border-line bg-paper-deep/40 px-6 py-20 text-center">
        <h2 className="font-display text-2xl text-ink">Your cart is empty</h2>
        {notice ? <p className="mx-auto mt-3 max-w-md text-sm text-muted">{notice}</p> : null}
        <Button href="/shop" size="lg" className="mt-7">
          Continue shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
      <div>
        <h2 className="sr-only">Items in your cart</h2>
        {notice ? (
          <p role="status" className="mb-4 border border-line px-4 py-3 text-sm text-ink">
            {notice}
          </p>
        ) : null}
        <ul className="divide-y divide-line border-y border-line">
          {view.map((line) => (
            <CartItem
              key={line.key}
              line={line}
              onQuantityChange={(quantity) => setQuantity(line.key, quantity)}
              onRemove={() => remove(line.key)}
            />
          ))}
        </ul>

        <Link
          href="/shop"
          className="mt-6 inline-block text-xs uppercase tracking-[0.12em] text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          Continue shopping
        </Link>
      </div>

      <CartSummary
        totals={totals}
        provisionalPricing={provisionalPricing}
        className="lg:sticky lg:top-24"
      >
        {canCheckout ? (
          <Button href="/checkout" size="lg" fullWidth>
            Proceed to Checkout
          </Button>
        ) : (
          // A disabled <button>, not a styled-dead <Link> — an anchor with no
          // href is unreachable by keyboard and announces as plain text, so a
          // screen-reader user would never learn the control exists.
          <Button type="button" size="lg" fullWidth disabled>
            Proceed to Checkout
          </Button>
        )}
      </CartSummary>
    </div>
  );
}
