'use client';

import type { FilterChip } from '@/lib/commerce/local/filters';
import { cn } from '@/lib/utils/cn';

/**
 * The dismissible summary of what is currently narrowing the grid. It doubles
 * as the only place the whole selection is visible on mobile, where the filter
 * rail lives behind a sheet.
 */
export function ActiveFilters({
  chips,
  onRemove,
  onClear,
  className,
}: {
  chips: FilterChip[];
  onRemove: (chip: FilterChip) => void;
  onClear: () => void;
  className?: string;
}) {
  if (chips.length === 0) return null;

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <h2 className="sr-only">Active filters</h2>

      {chips.map((chip) => (
        <button
          key={`${chip.kind}:${chip.value}`}
          type="button"
          onClick={() => onRemove(chip)}
          className="group inline-flex items-center gap-2 border border-line bg-paper-deep px-3 py-1.5 text-xs text-ink transition-colors hover:border-ink"
        >
          <span>{chip.label}</span>
          <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden="true" className="text-muted transition-colors group-hover:text-ink">
            <path d="M1 1l7 7M8 1L1 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Remove filter</span>
        </button>
      ))}

      <button
        type="button"
        onClick={onClear}
        className="ml-1 text-xs text-muted underline underline-offset-4 transition-colors hover:text-ink"
      >
        Clear all
      </button>
    </div>
  );
}
