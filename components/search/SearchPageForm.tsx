'use client';

import { useState } from 'react';
import { SearchInput } from './SearchInput';
import { Button } from '@/components/ui/Button';

/**
 * The search field on the results page.
 *
 * A plain GET form: submitting navigates to `/search?q=…`, which is what makes
 * a result page shareable and lets the back button walk through searches. It
 * needs client state only to drive its own clear button.
 */
export function SearchPageForm({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);

  return (
    <form role="search" action="/search" method="get" className="flex max-w-xl gap-3">
      <SearchInput value={query} onChange={setQuery} className="flex-1" />
      <Button type="submit" size="lg">
        Search
      </Button>
    </form>
  );
}
