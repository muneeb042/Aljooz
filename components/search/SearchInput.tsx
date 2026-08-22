'use client';

import { useId } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * The search field itself, used both inside the dialog and on the results
 * page. `type="search"` so it announces as a search box and gets the platform
 * clear affordance where one exists; the explicit clear button is for the rest.
 */
export function SearchInput({
  value,
  onChange,
  placeholder = 'Search walnuts, saffron, kahwa…',
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const id = useId();

  return (
    <div className={cn('relative flex items-center', className)}>
      <label htmlFor={id} className="sr-only">
        Search products
      </label>

      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="pointer-events-none absolute left-4 text-muted"
      >
        <circle cx="6.8" cy="6.8" r="5.3" stroke="currentColor" strokeWidth="1.4" fill="none" />
        <path d="M10.8 10.8L15 15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>

      <input
        id={id}
        name="q"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className="h-13 w-full border border-line bg-white pl-11 pr-11 text-[0.95rem] text-text placeholder:text-muted/60 focus:border-ink focus:outline-none"
      />

      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2 flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-ink"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}
