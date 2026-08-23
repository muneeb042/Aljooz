'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import type { Order, Product } from '@/lib/commerce/types';
import { getLastOrderSnapshot } from '@/lib/checkout/last-order';
import { resolveCartLines } from '@/lib/cart/resolve';
import { DemoModeNotice } from './DemoModeNotice';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatINR, formatDate } from '@/lib/utils/format';
import { PAYMENT_METHOD_LABELS } from '@/lib/validation/checkout';
import { business } from '@/content/business';

/**
 * The order that was just placed.
 *
 * Read from sessionStorage rather than from a database, because there is no
 * database yet. Reached without one — a fresh tab, a shared link, a cleared
 * session — it says so instead of inventing an order.
 */
export function OrderConfirmation({ products }: { products: Product[] }) {
  // The order is browser-only state. Read through a store rather than mirrored
  // into an effect, which Next 16's lint rules forbid.
  const mounted = useSyncExternalStore(subscribe, onClient, onServer);
  const order = useSyncExternalStore(subscribe, getLastOrderSnapshot, () => null);

  // Until the client has read sessionStorage, "no order" is not yet true —
  // saying so and then correcting it would be its own small lie.
  if (!mounted) return <Loading />;
  if (!order) return <NoOrder />;

  const lines = resolveCartLines(products, order.lines);

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-[0.7rem] uppercase tracking-[0.22em] text-gold-ink">Order placed</p>
      <h1 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl">
        Thank you{firstName(order) ? `, ${firstName(order)}` : ''}.
      </h1>
      <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-muted">
        {order.mode === 'demo'
          ? 'Your order has been recorded in this browser. Nothing has been charged and nothing will arrive.'
          : `A confirmation is on its way to ${order.address.email}.`}
      </p>

      {order.mode === 'demo' ? <DemoModeNotice placed className="mt-8" /> : null}

      <dl className="mt-8 grid gap-x-8 gap-y-4 border-y border-line py-6 sm:grid-cols-3">
        <div>
          <dt className="text-xs uppercase tracking-[0.14em] text-muted">Order reference</dt>
          <dd className="mt-1 break-all text-sm text-ink">{order.id}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.14em] text-muted">Placed</dt>
          <dd className="mt-1 text-sm text-ink">{formatDate(order.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.14em] text-muted">Payment</dt>
          <dd className="mt-1 text-sm text-ink">
            {PAYMENT_METHOD_LABELS[order.paymentMethod]}
          </dd>
        </div>
      </dl>

      <section aria-labelledby="order-items" className="mt-10">
        <h2 id="order-items" className="font-display text-xl text-ink">
          What you ordered
        </h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {lines.map((line) => (
            <li key={line.key} className="flex items-baseline justify-between gap-4 py-4">
              <div className="min-w-0">
                <Link
                  href={`/product/${line.product.slug}`}
                  className="text-[0.95rem] text-ink underline-offset-4 hover:underline"
                >
                  {line.product.name}
                </Link>
                <p className="mt-0.5 text-xs uppercase tracking-[0.12em] text-muted">
                  {line.variant.label} × {line.quantity}
                </p>
              </div>
              <span className="shrink-0 text-sm tabular-nums text-ink">
                {formatINR(line.lineTotal)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-5 space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Subtotal</dt>
            <dd className="tabular-nums text-ink">{formatINR(order.totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Shipping</dt>
            <dd className="tabular-nums text-ink">
              {order.totals.shipping === 0 ? 'Free' : formatINR(order.totals.shipping)}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-line pt-2 text-base">
            <dt className="text-ink">Total</dt>
            <dd className="font-display text-xl tabular-nums text-ink">
              {formatINR(order.totals.total)}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="order-address" className="mt-10">
        <h2 id="order-address" className="font-display text-xl text-ink">
          Delivering to
        </h2>
        <address className="mt-3 text-[0.95rem] not-italic leading-relaxed text-muted">
          {order.address.fullName}
          <br />
          {order.address.address1}
          {order.address.address2 ? (
            <>
              <br />
              {order.address.address2}
            </>
          ) : null}
          <br />
          {order.address.city}, {order.address.state} {order.address.pincode}
          <br />
          {order.address.phone}
        </address>
      </section>

      <p className="mt-10 text-xs leading-relaxed text-muted">
        Packed and marketed by {business.name}, {business.address.line1},{' '}
        {business.address.line2}, {business.address.state}.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button href="/shop" size="lg">
          Continue shopping
        </Button>
        <Button href="/" variant="secondary" size="lg">
          Back to home
        </Button>
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-40" />
      <p className="sr-only" role="status">
        Loading your order.
      </p>
    </div>
  );
}

function NoOrder() {
  return (
    <div className="mx-auto max-w-xl border border-line bg-paper-deep/40 px-6 py-20 text-center">
      <h1 className="font-display text-2xl text-ink">We can&apos;t find that order</h1>
      <p className="mx-auto mt-3 text-sm leading-relaxed text-muted">
        Order details are held only in the browser tab that placed the order, so a new tab or a
        cleared session will not have them. If you placed an order, the confirmation email is the
        record.
      </p>
      <Button href="/shop" size="lg" className="mt-7">
        Back to the shop
      </Button>
    </div>
  );
}

function firstName(order: Order): string {
  return order.address.fullName.trim().split(/\s+/)[0] ?? '';
}

/** sessionStorage does not change under us within a tab, so nothing to watch. */
function subscribe() {
  return () => {};
}

const onClient = () => true;
const onServer = () => false;
