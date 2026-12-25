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
      className={cn('rounded-md bg-tint px-5 py-4', className)}
    >
      <p className="font-semibold text-ink">Demo mode</p>
      <p className="mt-1 text-text">
        {placed
          ? 'No payment was taken and no order will be sent. This store is a demonstration, and the order below exists only in this browser.'
          : 'No payment will be taken and no order will be sent. This store is a demonstration and is not taking orders yet.'}
      </p>
    </div>
  );
}

/** On a trial copy, where orders are saved and payment is pretended. */
export function TestModeNotice({ className }: { className?: string }) {
  return (
    <div role="note" className={cn('rounded-md bg-tint px-5 py-4', className)}>
      <p className="font-semibold text-ink">Trial copy</p>
      <p className="mt-1 text-text">
        Orders here are saved for testing. No money moves and nothing is sent, so use made-up
        details.
      </p>
    </div>
  );
}
