'use client';

import { useCallback, useOptimistic, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Category } from '@/lib/commerce/types';
import {
  activeChips,
  clearFilters,
  removeChip,
  serializeFilters,
  type Facets,
  type FilterState,
} from '@/lib/commerce/local/filters';
import { FilterPanel } from './FilterPanel';
import { FilterSheet } from './FilterSheet';
import { SortSelect } from './SortSelect';
import { ActiveFilters } from './ActiveFilters';
import { ResultCount } from './ResultCount';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';

/**
 * The browsing shell shared by the shop and the category pages.
 *
 * It owns one piece of client state — the filter selection — and keeps it in
 * the URL, so results are shareable and the back button steps back through
 * filters. The grid itself arrives as `children`, already rendered on the
 * server, which keeps the catalogue out of the client bundle.
 */
export function ShopLayout({
  basePath,
  state,
  facets,
  categories,
  showCategoryFilter = true,
  resultCount,
  totalCount,
  children,
}: {
  basePath: string;
  state: FilterState;
  facets: Facets;
  categories: Category[];
  showCategoryFilter?: boolean;
  resultCount: number;
  totalCount: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // The controls follow the tick immediately; React reverts them if the
  // navigation they optimistically assumed never lands.
  const [current, setCurrent] = useOptimistic(state);

  const apply = useCallback(
    (next: FilterState) => {
      startTransition(() => {
        setCurrent(next);
        const query = serializeFilters(next).toString();
        // Filtering is a refinement of the page you are on, not a new one, so
        // the scroll position is left where it was.
        router.push(query ? `${basePath}?${query}` : basePath, { scroll: false });
      });
    },
    [basePath, router, setCurrent],
  );

  const clear = useCallback(() => apply(clearFilters(current)), [apply, current]);
  const chips = activeChips(current, categories);

  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pb-10 pr-2">
          <h2 className="sr-only">Filters</h2>
          <FilterPanel
            state={current}
            facets={facets}
            showCategories={showCategoryFilter}
            onChange={apply}
          />
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex items-center gap-4">
            <FilterSheet
              className="lg:hidden"
              state={current}
              facets={facets}
              showCategories={showCategoryFilter}
              resultCount={resultCount}
              onChange={apply}
              onClear={clear}
            />
            <ResultCount shown={resultCount} total={totalCount} />
          </div>
          <SortSelect value={current.sort} onChange={(sort) => apply({ ...current, sort })} />
        </div>

        <ActiveFilters chips={chips} onRemove={(chip) => apply(removeChip(current, chip))} onClear={clear} className="pt-5" />

        <div
          aria-busy={pending || undefined}
          className={cn('pt-8 transition-opacity duration-200', pending && 'opacity-55')}
        >
          {resultCount === 0 ? <NoResults onClear={clear} /> : children}
        </div>
      </div>
    </div>
  );
}

function NoResults({ onClear }: { onClear: () => void }) {
  return (
    <div className="border border-line bg-paper-deep/50 px-6 py-16 text-center">
      <h2 className="font-display text-2xl text-ink">Nothing matches those filters</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
        The AL-JOOZ range is small and deliberately so. Try widening the price range or clearing a
        filter to see the rest of it.
      </p>
      <Button variant="secondary" size="md" onClick={onClear} className="mt-6">
        Clear all filters
      </Button>
    </div>
  );
}
