'use client';

import { cn } from '@/lib/utils/cn';

/**
 * Minus / value / plus. The value is a live region so screen readers hear the
 * new quantity without the control stealing focus.
 */
export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
  label = 'Quantity',
  size = 'md',
  className,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const box = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';

  return (
    <div
      className={cn('inline-flex items-center border border-line bg-white', className)}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
        className={cn(
          box,
          'flex items-center justify-center text-muted transition-colors hover:text-ink disabled:opacity-35',
        )}
      >
        <svg width="12" height="2" viewBox="0 0 12 2" aria-hidden="true">
          <path d="M0 1h12" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>

      <span
        aria-live="polite"
        className={cn(
          'min-w-9 text-center text-sm tabular-nums text-ink',
          size === 'sm' && 'min-w-8 text-sm',
        )}
      >
        {value}
      </span>

      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
        className={cn(
          box,
          'flex items-center justify-center text-muted transition-colors hover:text-ink disabled:opacity-35',
        )}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M6 0v12M0 6h12" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
    </div>
  );
}
