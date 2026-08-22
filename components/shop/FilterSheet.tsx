'use client';

import { useState } from 'react';
import type { FilterState, Facets } from '@/lib/commerce/local/filters';
import { activeFilterCount } from '@/lib/commerce/local/filters';
import { FilterPanel } from './FilterPanel';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';

/**
 * The mobile face of the filter rail: a button that opens the panel as a
 * bottom sheet. It stays open while filters are ticked — narrowing a search is
 * usually several taps, and closing after each one would fight the user.
 */
export function FilterSheet({
  state,
  facets,
  showCategories = true,
  resultCount,
  onChange,
  onClear,
  className,
}: {
  state: FilterState;
  facets: Facets;
  showCategories?: boolean;
  resultCount: number;
  onChange: (next: FilterState) => void;
  onClear: () => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const count = activeFilterCount(state);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        className={cn(
          'inline-flex h-11 items-center gap-2 border border-line px-4 text-sm text-ink transition-colors hover:border-ink',
          className,
        )}
      >
        <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true">
          <path
            d="M0 1.5h14M2.5 6h9M5 10.5h4"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
        Filter
        {count > 0 ? (
          <span className="flex h-5 min-w-5 items-center justify-center bg-ink px-1 text-[0.65rem] tabular-nums text-paper">
            {count}
          </span>
        ) : null}
      </button>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Filter"
        side="bottom"
        footer={
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="md" onClick={onClear} className="flex-1">
              Clear all
            </Button>
            <Button size="md" onClick={() => setOpen(false)} className="flex-1">
              Show {resultCount}
            </Button>
          </div>
        }
      >
        <FilterPanel
          state={state}
          facets={facets}
          showCategories={showCategories}
          onChange={onChange}
        />
      </Drawer>
    </>
  );
}
