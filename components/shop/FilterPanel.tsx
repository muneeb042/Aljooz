'use client';

import { useId, useState } from 'react';
import type { FilterState, Facets, FacetOption } from '@/lib/commerce/local/filters';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { formatINR } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

/**
 * The filter rail: category, size, price and availability.
 *
 * Purely presentational — it reports the state it would like and lets the
 * owner put that in the URL. There is no rating filter while the review set is
 * empty; see `lib/commerce/local/filters.ts`.
 */
export function FilterPanel({
  state,
  facets,
  showCategories = true,
  onChange,
  className,
}: {
  state: FilterState;
  facets: Facets;
  showCategories?: boolean;
  onChange: (next: FilterState) => void;
  className?: string;
}) {
  function toggle(key: 'categories' | 'sizes', value: string) {
    const current = state[key];
    const next = current.includes(value)
      ? current.filter((entry) => entry !== value)
      : [...current, value];
    onChange({ ...state, [key]: next });
  }

  return (
    <div className={cn('space-y-8', className)}>
      {showCategories && facets.categories.length > 1 ? (
        <CheckboxGroup
          legend="Category"
          options={facets.categories}
          selected={state.categories}
          onToggle={(value) => toggle('categories', value)}
        />
      ) : null}

      {facets.sizes.length > 1 ? (
        <CheckboxGroup
          legend="Pack size"
          options={facets.sizes}
          selected={state.sizes}
          // Across the whole catalogue this runs to fifteen-odd sizes, most of
          // them unique to one product. Within a category it is short already.
          collapseAfter={SIZE_OPTIONS_SHOWN}
          onToggle={(value) => toggle('sizes', value)}
        />
      ) : null}

      <PriceRange
        // Remounts when the applied range changes, so the inputs never hold a
        // stale draft after the back button or a dismissed chip.
        key={`${state.minPrice ?? ''}-${state.maxPrice ?? ''}`}
        state={state}
        facets={facets}
        onChange={onChange}
      />

      <fieldset>
        <Legend>Availability</Legend>
        <CheckboxRow
          label="In stock only"
          count={facets.inStockCount}
          checked={state.inStockOnly}
          onChange={() => onChange({ ...state, inStockOnly: !state.inStockOnly })}
        />
      </fieldset>
    </div>
  );
}

/** How many pack sizes the rail shows before it needs a "show all". */
const SIZE_OPTIONS_SHOWN = 6;

function Legend({ children }: { children: React.ReactNode }) {
  return (
    <legend className="mb-3 text-xs uppercase tracking-[0.18em] text-ink">{children}</legend>
  );
}

function CheckboxGroup({
  legend,
  options,
  selected,
  collapseAfter,
  onToggle,
}: {
  legend: string;
  options: FacetOption[];
  selected: string[];
  collapseAfter?: number;
  onToggle: (value: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const collapsible = collapseAfter !== undefined && options.length > collapseAfter;

  // A ticked option is always shown, however far down the list it sits —
  // otherwise a filter would be active with no way to see or remove it here.
  const visible =
    collapsible && !expanded
      ? options.filter((option, index) => index < collapseAfter || selected.includes(option.value))
      : options;

  return (
    <fieldset>
      <Legend>{legend}</Legend>
      <div className="space-y-0.5">
        {visible.map((option) => (
          <CheckboxRow
            key={option.value}
            label={option.label}
            count={option.count}
            checked={selected.includes(option.value)}
            // A zero-count option stays operable while it is ticked, so it can
            // always be unticked again.
            disabled={option.count === 0 && !selected.includes(option.value)}
            onChange={() => onToggle(option.value)}
          />
        ))}
      </div>

      {collapsible ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="mt-2 text-xs text-muted underline underline-offset-4 transition-colors hover:text-ink"
        >
          {expanded ? 'Show fewer' : `Show all ${options.length}`}
        </button>
      ) : null}
    </fieldset>
  );
}

function CheckboxRow({
  label,
  count,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  const id = useId();
  // Named explicitly: built from the label and count, the accessible name would
  // run them together as "Honey2".
  const name = `${label} (${count} ${count === 1 ? 'product' : 'products'})`;

  return (
    <div className="flex items-center gap-3 py-1.5">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        aria-label={name}
        className="h-4 w-4 shrink-0 accent-[var(--color-ink)] disabled:opacity-40"
      />
      <label
        htmlFor={id}
        className={cn(
          'flex flex-1 cursor-pointer items-baseline justify-between gap-3 text-sm',
          disabled ? 'cursor-not-allowed text-muted/55' : 'text-text',
        )}
      >
        <span>{label}</span>
        <span className="text-xs tabular-nums text-muted">{count}</span>
      </label>
    </div>
  );
}

function PriceRange({
  state,
  facets,
  onChange,
}: {
  state: FilterState;
  facets: Facets;
  onChange: (next: FilterState) => void;
}) {
  const [from, setFrom] = useState(state.minPrice === undefined ? '' : String(state.minPrice));
  const [to, setTo] = useState(state.maxPrice === undefined ? '' : String(state.maxPrice));

  function read(raw: string): number | undefined {
    const value = Number(raw);
    return raw.trim() === '' || !Number.isFinite(value) || value < 0 ? undefined : Math.round(value);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onChange({ ...state, minPrice: read(from), maxPrice: read(to) });
      }}
    >
      <fieldset>
        <Legend>Price</Legend>
        <p className="mb-3 text-xs text-muted">
          {formatINR(facets.priceFloor)} – {formatINR(facets.priceCeiling)} across this range.
        </p>
        <div className="flex items-end gap-3">
          <Input
            label="From"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={from}
            placeholder={String(facets.priceFloor)}
            onChange={(event) => setFrom(event.target.value)}
            wrapperClassName="flex-1"
          />
          <Input
            label="To"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={to}
            placeholder={String(facets.priceCeiling)}
            onChange={(event) => setTo(event.target.value)}
            wrapperClassName="flex-1"
          />
        </div>
        <Button type="submit" variant="secondary" size="sm" fullWidth className="mt-3">
          Apply price
        </Button>
      </fieldset>
    </form>
  );
}
