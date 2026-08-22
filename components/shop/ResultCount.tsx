import { cn } from '@/lib/utils/cn';

/**
 * The running result count. Announced politely so a screen-reader user hears
 * the effect of a filter they just ticked without moving focus.
 */
export function ResultCount({
  shown,
  total,
  className,
}: {
  shown: number;
  total: number;
  className?: string;
}) {
  const noun = shown === 1 ? 'product' : 'products';

  return (
    <p
      aria-live="polite"
      className={cn('text-xs uppercase tracking-[0.14em] text-muted', className)}
    >
      {shown === total ? `${total} ${noun}` : `${shown} of ${total} ${noun}`}
    </p>
  );
}
