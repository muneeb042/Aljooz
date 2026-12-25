import type { SavedOrder } from '@/lib/orders/types';
import { formatINR } from '@/lib/utils/format';

/** What was bought and what it came to, for the customer and the seller alike. */
export function OrderLines({ order }: { order: SavedOrder }) {
  const sums: [string, number][] = [
    ['Subtotal', order.subtotal],
    ...(order.discount > 0 ? [['Discount', -order.discount] as [string, number]] : []),
    ['Delivery', order.shipping],
  ];

  return (
    <>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {order.lines.map((line) => (
          <li key={line.variant_id} className="flex items-baseline justify-between gap-4 py-3">
            <span className="min-w-0 text-ink">
              {line.name}
              <span className="block text-sm text-muted">
                {line.label} × {line.quantity}
              </span>
            </span>
            <span className="shrink-0 tabular-nums text-ink">{formatINR(line.line_total)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-3 space-y-1">
        {sums.map(([name, amount]) => (
          <div key={name} className="flex justify-between gap-4 text-sm">
            <dt className="text-muted">{name}</dt>
            <dd className="tabular-nums text-ink">{formatINR(amount)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t border-line pt-2">
          <dt className="text-ink">Total</dt>
          <dd className="font-display text-xl tabular-nums text-ink">{formatINR(order.total)}</dd>
        </div>
      </dl>
    </>
  );
}
