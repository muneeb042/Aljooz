import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { repo } from '@/lib/commerce/local';
import {
  applyFilters,
  buildFacets,
  parseFilters,
  toSearchParams,
} from '@/lib/commerce/local/filters';
import { Container } from '@/components/ui/Container';
import { PageBand } from '@/components/ui/PageBand';
import { toneFor } from '@/content/tones';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ShopLayout } from '@/components/shop/ShopLayout';
import { CategoryRail } from '@/components/shop/CategoryRail';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, categorySchema } from '@/lib/seo/schema';

type Params = Promise<{ category: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export function generateStaticParams() {
  return repo.getCategories().map((category) => ({ category: category.slug }));
}

// Every address is known at build time, so any other one is a real 404.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category: slug } = await params;
  const category = repo.getCategory(slug);
  if (!category) return {};

  return buildMetadata({
    title: category.name,
    description: category.description,
    // Canonical to the bare category: a filtered or sorted view is the same
    // page of the same products, and each URL permutation would compete.
    path: `/shop/${category.slug}`,
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { category: slug } = await params;
  const category = repo.getCategory(slug);
  if (!category) notFound();

  const state = parseFilters(toSearchParams(await searchParams));

  const categories = repo.getCategories();
  const products = repo.getProductsByCategory(category.slug);
  const facets = buildFacets(products, state, categories);
  const results = applyFilters(products, state);

  return (
    <>
      {/* The full category, not the filtered view — the canonical URL points at
          the unfiltered page, so the item list has to match it. */}
      <JsonLd
        data={[
          categorySchema(category, products),
          breadcrumbSchema([
            { name: 'Shop', path: '/shop' },
            { name: category.name, path: `/shop/${category.slug}` },
          ]),
        ]}
      />
      <PageBand title={category.name} description={category.description} tone={toneFor(category.id)} />
      <Container className="py-8 sm:py-10">
      <CategoryRail categories={categories} activeSlug={category.slug} className="mb-6" />

      <ShopLayout
        basePath={`/shop/${category.slug}`}
        state={state}
        facets={facets}
        categories={categories}
        showCategoryFilter={false}
        resultCount={results.length}
        totalCount={products.length}
      >
        <ProductGrid products={results} columns={3} priorityCount={1} headingLevel={2} />
      </ShopLayout>
      </Container>
    </>
  );
}
