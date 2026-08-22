'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Category } from '@/lib/commerce/types';
import { searchIndex, type SearchIndexEntry } from '@/lib/search';
import { Modal } from '@/components/ui/Modal';
import { SearchInput } from './SearchInput';
import { SearchResults } from './SearchResults';
import { SearchEmptyState } from './SearchEmptyState';
import { cn } from '@/lib/utils/cn';

type Status = 'idle' | 'loading' | 'ready' | 'error';

/**
 * Instant search: the header trigger, the Cmd/Ctrl-K shortcut, and the dialog.
 *
 * The catalogue never reaches the client bundle. Instead the first keystroke
 * fetches a small static index, and every keystroke after that ranks locally
 * using the same scoring code the server uses — so this and `/search` cannot
 * disagree about what comes first.
 *
 * The dialog is a real GET form pointed at `/search`, so Enter always reaches
 * the server-rendered results page, whether or not the index ever loaded.
 */
export function SearchDialog({
  categories,
  triggerClassName,
}: {
  /** The kitchen categories, offered as a way back in when nothing matches. */
  categories: Category[];
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [entries, setEntries] = useState<SearchIndexEntry[]>([]);
  const fetching = useRef(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
        // Whichever way it toggled, the field starts empty.
        setQuery('');
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Fetched on the first keystroke rather than on open: a dialog opened and
  // dismissed should cost nothing.
  async function ensureIndex() {
    if (fetching.current) return;
    fetching.current = true;
    setStatus('loading');
    try {
      const response = await fetch('/search-index.json');
      if (!response.ok) throw new Error(`Index responded ${response.status}`);
      setEntries((await response.json()) as SearchIndexEntry[]);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }

  function onQueryChange(value: string) {
    setQuery(value);
    if (value.trim()) void ensureIndex();
  }

  function close() {
    setOpen(false);
    // Start fresh next time. Leaving the old query behind puts the cursor at
    // the end of it, so the next thing typed silently appends.
    setQuery('');
  }

  const results = useMemo(() => searchIndex(entries, query), [entries, query]);
  const trimmed = query.trim();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search"
        aria-keyshortcuts="Control+K Meta+K"
        className={cn('flex h-11 w-11 items-center justify-center', triggerClassName)}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <circle cx="7.6" cy="7.6" r="6" stroke="currentColor" strokeWidth="1.4" fill="none" />
          <path d="M12 12l4.6 4.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>

      <Modal open={open} onClose={close} label="Search products">
        <div className="flex items-center gap-2 border-b border-line p-4">
          {/* The form comes first so the modal's focus lands in the field, and
              so Enter reaches /search whether or not the index ever loaded. */}
          <form role="search" action="/search" method="get" className="min-w-0 flex-1">
            <SearchInput value={query} onChange={onQueryChange} />
          </form>
          <button
            type="button"
            onClick={close}
            aria-label="Close search"
            className="flex h-11 w-11 shrink-0 items-center justify-center text-muted transition-colors hover:text-ink"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-3">
          {trimmed === '' ? (
            <SearchEmptyState categories={categories} onNavigate={close} />
          ) : status === 'loading' ? (
            <p role="status" className="px-1 py-8 text-center text-sm text-muted">
              Searching…
            </p>
          ) : status === 'error' ? (
            <p role="status" className="px-1 py-8 text-center text-sm leading-relaxed text-muted">
              Instant search could not load. The full results page below still works.
            </p>
          ) : results.length === 0 ? (
            <SearchEmptyState query={trimmed} categories={categories} onNavigate={close} />
          ) : (
            <SearchResults results={results} onNavigate={close} />
          )}
        </div>

        {trimmed ? (
          <div className="border-t border-line p-4">
            <Link
              href={`/search?q=${encodeURIComponent(trimmed)}`}
              onClick={close}
              className="block text-center text-xs uppercase tracking-[0.12em] text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              See all results for “{trimmed}”
            </Link>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
