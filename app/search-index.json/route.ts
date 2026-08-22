import { NextResponse } from 'next/server';
import { repo } from '@/lib/commerce/local';
import { buildSearchIndex } from '@/lib/search';

/**
 * The static search index, at /search-index.json.
 *
 * Prerendered at build time and served as a plain file — the instant-search
 * dialog fetches it once, on the first keystroke, and ranks locally from then
 * on. Generating it here rather than from a standalone script keeps the
 * catalogue as the single source: it is built from the same TypeScript content
 * modules every page reads, so it cannot drift out of date.
 */
export const dynamic = 'force-static';

export function GET() {
  return NextResponse.json(buildSearchIndex(repo.getProducts(), repo.getCategories()));
}
