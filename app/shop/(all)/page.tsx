import type { Metadata } from 'next';
import { repo } from '@/lib/commerce/local';
import {
  applyFilters,
  buildFacets,
  parseFilters,
  toSearchParams,
} from '@/lib/commerce/local/filters';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductGrid } from '@/components/products/ProductGrid';
import { CategoryRail } from '@/components/shop/CategoryRail';
import { ShopLayout } from '@/components/shop/ShopLayout';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'All products',
  description:
    'Every AL-JOOZ product: Kashmiri walnuts and Mamra almonds, saffron, raw honey, Shahi Kahwa, spices, oils and more.',
  path: '/shop',
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const state = parseFilters(toSearchParams(await searchParams));

  const categories = repo.getCategories();
  const products = repo.getProducts();
  const facets = buildFacets(products, state, categories);
  const results = applyFilters(products, state);

  return (
    <Container className="py-8 sm:py-12">
      <SectionHeading as="h1" title="All products" className="mb-6" />
      <CategoryRail categories={categories} className="mb-6 lg:hidden" />

      <ShopLayout
        basePath="/shop"
        state={state}
        facets={facets}
        categories={categories}
        resultCount={results.length}
        totalCount={products.length}
      >
        <ProductGrid products={results} columns={3} priorityCount={1} headingLevel={2} />
      </ShopLayout>
    </Container>
  );
}
