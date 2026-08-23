import Link from 'next/link';
import type { Category } from '@/lib/commerce/types';
import { cn } from '@/lib/utils/cn';

/**
 * What to show when a search returns nothing, and what to show before anything
 * has been typed.
 *
 * A bare "no results" is a dead end on a range of eighteen products — the
 * shopper almost certainly wants something we sell, under a name we did not
 * think of. So both states offer the kitchen categories as a way back in.
 */
export function SearchEmptyState({
  query,
  categories,
  onNavigate,
  className,
}: {
  /** Absent before anything is typed; present when a query found nothing. */
  query?: string;
  categories: Category[];
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <div className={cn('px-1 py-6 text-center', className)}>
      {query ? (
        <>
          <p className="font-display text-xl text-ink">
            Nothing matches <span className="text-gold-ink">{query}</span>
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            The AL-JOOZ range is small and deliberately so. It may be here under another name.
          </p>
        </>
      ) : (
        <p className="text-sm text-muted">Or start from the kitchen.</p>
      )}

      <ul className="mt-5 flex flex-wrap justify-center gap-2">
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/shop/${category.slug}`}
              onClick={onNavigate}
              className="inline-flex h-9 items-center border border-line px-4 text-xs uppercase tracking-[0.12em] text-muted transition-colors hover:border-ink hover:text-ink"
            >
              {category.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
