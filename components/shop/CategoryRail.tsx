import Link from 'next/link';
import type { Category } from '@/lib/commerce/types';
import { cn } from '@/lib/utils/cn';

/**
 * The switcher between category landing pages. Plain links, so each category
 * stays a crawlable destination rather than a client-side filter state.
 */
export function CategoryRail({
  categories,
  activeSlug,
  className,
}: {
  categories: Category[];
  activeSlug?: string;
  className?: string;
}) {
  const pill =
    'inline-flex h-9 shrink-0 items-center whitespace-nowrap border px-4 text-xs uppercase tracking-[0.12em] transition-colors';

  return (
    // Scrolls sideways on a phone, where ten pills will never fit; wraps from
    // sm up, so it is never clipped mid-word at the container edge.
    <nav aria-label="Categories" className={cn('-mx-5 px-5 sm:mx-0 sm:px-0', className)}>
      <ul className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:gap-y-2.5 sm:overflow-visible">
        <li>
          <Link
            href="/shop"
            aria-current={activeSlug ? undefined : 'page'}
            className={cn(
              pill,
              activeSlug
                ? 'border-line text-muted hover:border-ink hover:text-ink'
                : 'border-ink bg-ink text-paper',
            )}
          >
            All
          </Link>
        </li>
        {categories.map((category) => {
          const active = category.slug === activeSlug;
          return (
            <li key={category.id}>
              <Link
                href={`/shop/${category.slug}`}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  pill,
                  active
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line text-muted hover:border-ink hover:text-ink',
                )}
              >
                {category.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
