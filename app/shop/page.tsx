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
import { GoldRule } from '@/components/brand/GoldRule';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ShopLayout } from '@/components/shop/ShopLayout';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Shop the range',
  description:
    'Every AL-JOOZ product in one place — Kashmiri walnut kernels and Mamra almonds, hand-harvested saffron, raw honey, Shahi Kahwa, spices, oils and more.',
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
    <Container className="py-12 sm:py-16">
      <header className="max-w-2xl">
        <SectionHeading
          as="h1"
          eyebrow="The full range"
          title="Shop AL-JOOZ"
          description="Eighteen products, each one sourced in Kashmir and packed at Chadoora in Budgam. Filter by what you cook with, what you gift, or what fits the shelf."
        />
      </header>

      <GoldRule className="my-10" />

      <ShopLayout
        basePath="/shop"
        state={state}
        facets={facets}
        categories={categories}
        resultCount={results.length}
        totalCount={products.length}
      >
        <ProductGrid products={results} columns={3} priorityCount={3} headingLevel={2} />
      </ShopLayout>
    </Container>
  );
}
