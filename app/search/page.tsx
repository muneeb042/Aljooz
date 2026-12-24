import type { Metadata } from 'next';
import { repo } from '@/lib/commerce/local';
import { kitchenCategories } from '@/content/categories';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductGrid } from '@/components/products/ProductGrid';
import { SearchPageForm } from '@/components/search/SearchPageForm';
import { SearchEmptyState } from '@/components/search/SearchEmptyState';
import { buildMetadata } from '@/lib/seo/metadata';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function queryFrom(params: Record<string, string | string[] | undefined>): string {
  const raw = params.q;
  return (Array.isArray(raw) ? raw[0] : raw ?? '').trim();
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const query = queryFrom(await searchParams);

  return buildMetadata({
    title: query ? `Search: ${query}` : 'Search',
    description: 'Search the AL-JOOZ range of Kashmiri dry fruits, saffron, honey and more.',
    path: '/search',
    // The bare page is worth indexing; a result page for an arbitrary query is
    // thin content that would compete with the category pages.
    noIndex: Boolean(query),
  });
}

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const query = queryFrom(await searchParams);
  const results = query ? repo.search(query) : [];

  return (
    <Container className="py-8 sm:py-12">
      <SectionHeading
        as="h1"
        title={query ? `Results for “${query}”` : 'Search'}
        description={
          query
            ? undefined
            : 'By name in English or Hindi, such as saffron or kesar.'
        }
        className="mb-8"
      />

      <SearchPageForm initialQuery={query} />

      {query === '' ? (
        <SearchEmptyState categories={kitchenCategories} />
      ) : results.length === 0 ? (
        <SearchEmptyState query={query} categories={kitchenCategories} />
      ) : (
        <>
          <p aria-live="polite" className="mb-6 text-sm text-muted">
            {results.length} {results.length === 1 ? 'product' : 'products'}
          </p>
          <ProductGrid
            products={results.map((result) => result.product)}
            columns={4}
            priorityCount={1}
            headingLevel={2}
          />
        </>
      )}
    </Container>
  );
}
