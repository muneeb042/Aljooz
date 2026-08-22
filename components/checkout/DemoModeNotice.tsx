import { cn } from '@/lib/utils/cn';

/**
 * The notice that must never be missable.
 *
 * No payment provider is configured, so nothing on this site can take money or
 * dispatch anything. Saying that plainly, in the same place every time, is the
 * whole point — a demo checkout that looks real is a trap.
 */
export function DemoModeNotice({
  placed = false,
  className,
}: {
  /** After the fact, the wording changes from "will not" to "was not". */
  placed?: boolean;
  className?: string;
}) {
  return (
    <div
      role="note"
      className={cn('border-l-2 border-gold bg-gold/8 px-5 py-4', className)}
    >
      <p className="text-xs uppercase tracking-[0.16em] text-ink">Demo mode</p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        {placed
          ? 'No payment was taken and no order will be dispatched. This store is a demonstration — the order below exists only in this browser.'
          : 'No payment will be taken and no order will be dispatched. This store is a demonstration; AL-JOOZ has no payment provider connected yet.'}
      </p>
    </div>
  );
}
