'use client';

import { useId } from 'react';
import { SORT_ORDERS, type SortOrder } from '@/lib/commerce/local/filters';
import { cn } from '@/lib/utils/cn';

/**
 * Sort order, as a native select — it gets the platform picker on mobile and
 * full keyboard support everywhere, which a custom listbox would have to rebuild.
 */
export function SortSelect({
  value,
  onChange,
  className,
}: {
  value: SortOrder;
  onChange: (value: SortOrder) => void;
  className?: string;
}) {
  const id = useId();

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <label htmlFor={id} className="sr-only text-sm text-muted sm:not-sr-only">
        Sort
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value as SortOrder)}
          className="h-11 appearance-none rounded-md border border-line bg-transparent pl-3 pr-8 text-sm text-ink focus:border-ink focus:outline-none"
        >
          {SORT_ORDERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <svg
          width="9"
          height="6"
          viewBox="0 0 9 6"
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
        >
          <path d="M1 1l3.5 3.5L8 1" stroke="currentColor" strokeWidth="1.2" fill="none" />
        </svg>
      </div>
    </div>
  );
}
