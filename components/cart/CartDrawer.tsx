'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart/context';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { CartItem } from './CartItem';
import { formatINR } from '@/lib/utils/format';
import { amountToMinimumOrder, meetsMinimumOrder, MINIMUM_ORDER_VALUE } from '@/lib/cart/totals';

export function CartDrawer() {
  const { isOpen, close, view, totals, setQuantity, remove } = useCart();
  const canCheckout = meetsMinimumOrder(totals);
  const shortfall = amountToMinimumOrder(totals.subtotal - totals.discount);
  const provisionalPricing = view.some((line) => line.variant.isDemoPricing);

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      title="Your cart"
      footer={
        view.length > 0 ? (
          <div className="space-y-4">
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular-nums text-ink">{formatINR(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd className="tabular-nums text-ink">{formatINR(totals.shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base">
                <dt className="text-ink">Total</dt>
                <dd className="tabular-nums text-ink">{formatINR(totals.total)}</dd>
              </div>
            </dl>

            {canCheckout ? (
              <Button href="/checkout" size="lg" fullWidth onClick={close}>
                Proceed to Checkout
              </Button>
            ) : (
              <Button type="button" size="lg" fullWidth disabled>
                Proceed to Checkout
              </Button>
            )}
            <Link
              href="/cart"
              onClick={close}
              className="block text-center text-xs uppercase tracking-[0.12em] text-muted underline-offset-4 hover:text-ink hover:underline"
            >
              View full cart
            </Link>
          </div>
        ) : null
      }
    >
      {view.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center py-16 text-center">
          <p className="font-display text-2xl text-ink">Your cart is empty</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
            Nothing here yet. The walnuts, saffron and kahwa are through that way.
          </p>
          <Button href="/shop" onClick={close} variant="secondary" className="mt-6">
            Continue shopping
          </Button>
        </div>
      ) : (
        <>
          {shortfall !== null ? (
            <p
              role="status"
              className="mb-2 border border-gold/40 bg-gold/5 px-3 py-2 text-xs text-ink"
            >
              Minimum order value is {formatINR(MINIMUM_ORDER_VALUE)}. Add {formatINR(shortfall)}{' '}
              more to check out.
            </p>
          ) : null}

          {provisionalPricing ? (
            <p className="mb-2 border border-gold/40 bg-gold/5 px-3 py-2 text-xs text-muted">
              One item carries a provisional price that AL-JOOZ has not yet confirmed.
            </p>
          ) : null}

          <ul className="divide-y divide-line">
            {view.map((line) => (
              <CartItem
                key={line.key}
                line={line}
                compact
                onQuantityChange={(quantity) => setQuantity(line.key, quantity)}
                onRemove={() => remove(line.key)}
              />
            ))}
          </ul>
        </>
      )}
    </Drawer>
  );
}
