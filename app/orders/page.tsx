import Link from 'next/link';
import { OrdersNav } from '@/components/orders/OrdersNav';
import { SignIn } from '@/components/orders/SignIn';
import { StatusBadge } from '@/components/orders/StatusBadge';
import { deliverEmails } from '@/lib/email/outbox';
import { formatWhen } from '@/lib/orders/format';
import { currentAdmin } from '@/lib/orders/session';
import { countToDo, listOrders, ORDER_VIEWS, PAGE_SIZE, type OrderView } from '@/lib/orders/store';
import { syncUnsettled } from '@/lib/payments/sync';
import { cn } from '@/lib/utils/cn';
import { formatINR } from '@/lib/utils/format';

const EMPTY: Record<OrderView, string> = {
  pack: 'Nothing to pack. New paid orders appear here.',
  ship: 'Nothing is waiting to ship.',
  shipped: 'Nothing has shipped yet.',
  unpaid: 'No unpaid orders.',
  all: 'No orders yet.',
};

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string; page?: string }>;
}) {
  const { db, email } = await currentAdmin();
  if (!email) {
    return (
      <div className="mx-auto max-w-sm">
        <h1 className="font-display text-3xl text-ink">Orders</h1>
        <p className="mt-2 text-muted">Sign in with your email. There is no password.</p>
        <SignIn />
      </div>
    );
  }

  const asked = await searchParams;
  const view: OrderView =
    asked.show && Object.hasOwn(ORDER_VIEWS, asked.show) ? (asked.show as OrderView) : 'pack';
  const page = Math.min(1000, Math.max(1, Math.floor(Number(asked.page)) || 1));

  // Opening this page also picks up any payment or email that was missed.
  await syncUnsettled(db);
  const [rows, toDo] = await Promise.all([listOrders(db, view, page), countToDo(db), deliverEmails(db)]);
  const orders = rows.slice(0, PAGE_SIZE);
  const now = new Date();
  const counts: Partial<Record<OrderView, number>> = toDo;

  return (
    <>
      <OrdersNav current="orders" />
      <h1 className="mt-6 font-display text-3xl text-ink">Orders</h1>

      <ul aria-label="Which orders" className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(ORDER_VIEWS) as OrderView[]).map((key) => (
          <li key={key}>
            <Link
              href={`/orders?show=${key}`}
              prefetch={false}
              aria-current={key === view ? 'true' : undefined}
              className={cn(
                'inline-flex h-11 items-center rounded-full border border-ink px-4 text-sm font-semibold',
                key === view ? 'bg-ink text-paper' : 'text-ink',
              )}
            >
              {ORDER_VIEWS[key].label}
              {counts[key] ? ` (${counts[key]})` : ''}
            </Link>
          </li>
        ))}
      </ul>

      {orders.length === 0 ? <p className="mt-10 text-muted">{EMPTY[view]}</p> : null}
      <ul className="mt-6 divide-y divide-line border-y border-line empty:hidden">
        {orders.map((order) => (
          <li key={order.id} className="relative py-4">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <Link
                href={`/orders/${order.number}`}
                prefetch={false}
                className="font-display text-lg text-ink after:absolute after:inset-0"
              >
                {order.number}
              </Link>
              <StatusBadge order={order} now={now} />
            </div>
            <p className="mt-1 text-ink">
              {order.full_name}, {order.city}
            </p>
            <p className="text-sm text-muted">
              {order.lines.map((line) => `${line.name} ${line.label} × ${line.quantity}`).join(', ')}
            </p>
            <p className="mt-1 flex justify-between gap-4 text-sm text-muted">
              <span>{formatWhen(order.created_at)}</span>
              <span className="tabular-nums text-ink">{formatINR(order.total)}</span>
            </p>
            {order.attention ? (
              <p className="mt-2 text-sm font-semibold text-red-800">{order.attention}</p>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="mt-6 flex justify-between">
        {page > 1 ? (
          <Link href={`/orders?show=${view}&page=${page - 1}`} className="font-semibold text-ink underline">
            Newer orders
          </Link>
        ) : (
          <span />
        )}
        {rows.length > PAGE_SIZE ? (
          <Link href={`/orders?show=${view}&page=${page + 1}`} className="font-semibold text-ink underline">
            Older orders
          </Link>
        ) : null}
      </div>
    </>
  );
}
