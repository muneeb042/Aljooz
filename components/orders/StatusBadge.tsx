import { sellerStatus } from '@/lib/orders/format';
import type { SavedOrder } from '@/lib/orders/types';
import { cn } from '@/lib/utils/cn';

const tones = { todo: 'bg-apricot', done: 'bg-pistachio', quiet: 'bg-paper-deep' } as const;

export function StatusBadge({ order, now }: { order: SavedOrder; now: Date }) {
  const { label, tone } = sellerStatus(order, now);
  return (
    <span className={cn('inline-block px-2.5 py-1 text-sm font-semibold text-ink', tones[tone])}>
      {label}
    </span>
  );
}
