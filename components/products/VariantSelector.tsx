'use client';

import { useId } from 'react';
import type { Variant } from '@/lib/commerce/types';
import { formatINR } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

/**
 * Pack size, as a real radio group.
 *
 * Native radios give arrow-key navigation, a single tab stop and correct
 * announcement for free — all of which a div-based pill row would have to
 * reimplement, usually incompletely.
 */
export function VariantSelector({
  variants,
  selectedId,
  onSelect,
  className,
}: {
  variants: Variant[];
  selectedId: string;
  onSelect: (variant: Variant) => void;
  className?: string;
}) {
  const groupName = useId();

  // Nothing to choose between: the size belongs in the price block instead.
  if (variants.length < 2) return null;

  return (
    <fieldset className={className}>
      <legend className="mb-3 text-xs uppercase tracking-[0.18em] text-ink">Size</legend>
      <div role="radiogroup" aria-label="Size" className="flex flex-wrap gap-2.5">
        {variants.map((variant) => {
          const id = `${groupName}-${variant.id}`;
          const soldOut = variant.inventory <= 0;

          return (
            <div key={variant.id}>
              <input
                type="radio"
                id={id}
                name={groupName}
                value={variant.id}
                checked={variant.id === selectedId}
                disabled={soldOut}
                onChange={() => onSelect(variant)}
                // Named explicitly: assembled from the size and price, the
                // accessible name would run them together as "250 g₹899".
                aria-label={`${variant.label}, ${soldOut ? 'sold out' : formatINR(variant.price)}`}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className={cn(
                  'flex min-w-20 cursor-pointer flex-col items-center gap-0.5 border px-4 py-2.5 text-center transition-colors',
                  'border-line hover:border-ink',
                  'peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper',
                  'peer-disabled:cursor-not-allowed peer-disabled:border-line peer-disabled:text-muted/50',
                  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
                )}
              >
                <span className={cn('text-sm', soldOut && 'line-through')}>{variant.label}</span>
                <span className="text-[0.7rem] tabular-nums opacity-70">
                  {soldOut ? 'Sold out' : formatINR(variant.price)}
                </span>
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
