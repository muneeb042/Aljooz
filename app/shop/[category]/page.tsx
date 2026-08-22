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
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GoldRule } from '@/components/brand/GoldRule';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ShopLayout } from '@/components/shop/ShopLayout';
import { CategoryRail } from '@/components/shop/CategoryRail';

type Params = Promise<{ category: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export function generateStaticParams() {
  return repo.getCategories().map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category: slug } = await params;
  const category = repo.getCategory(slug);
  if (!category) return {};

  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: `/shop/${category.slug}` },
  };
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
    <Container className="py-12 sm:py-16">
      <CategoryRail categories={categories} activeSlug={category.slug} className="mb-10" />

      <header className="max-w-2xl">
        <SectionHeading
          as="h1"
          eyebrow={category.tagline}
          title={category.name}
          description={category.description}
        />
      </header>

      <GoldRule className="my-10" />

      <ShopLayout
        basePath={`/shop/${category.slug}`}
        state={state}
        facets={facets}
        categories={categories}
        showCategoryFilter={false}
        resultCount={results.length}
        totalCount={products.length}
      >
        <ProductGrid products={results} columns={3} priorityCount={3} />
      </ShopLayout>
    </Container>
  );
}
