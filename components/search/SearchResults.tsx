'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { IndexSearchResult } from '@/lib/search';
import { formatINR } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

/**
 * The compact result rows shown inside the search dialog. The results page
 * uses the full product grid instead — a palette wants density, a landing page
 * wants the photography.
 *
 * No rating appears: the review set is empty, and a star row here would be the
 * same invention it would be anywhere else.
 */
export function SearchResults({
  results,
  onNavigate,
  className,
}: {
  results: IndexSearchResult[];
  /** Closes the dialog when a result is followed. */
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <ul className={cn('divide-y divide-line', className)}>
      {results.map(({ entry }) => (
        <li key={entry.slug}>
          <Link
            href={`/product/${entry.slug}`}
            onClick={onNavigate}
            // Named explicitly: assembled from its children the name would run
            // the price into the pack size.
            aria-label={`${entry.name} — from ${formatINR(entry.price)} for ${entry.sizeLabel}`}
            className="flex items-center gap-4 px-1 py-3 transition-colors hover:bg-paper-deep/60"
          >
            <span className="relative block h-14 w-12 shrink-0 overflow-hidden bg-paper-deep">
              <Image
                src={entry.image.src}
                alt=""
                fill
                sizes="48px"
                className="object-cover object-center"
              />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-lg text-ink">{entry.name}</span>
              <span className="block truncate text-xs text-muted">{entry.subtitle}</span>
            </span>

            <span className="shrink-0 text-right">
              <span className="block text-sm tabular-nums text-ink">
                {formatINR(entry.price)}
              </span>
              <span className="block text-[0.7rem] uppercase tracking-[0.12em] text-muted">
                {entry.sizeLabel}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
