import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { repo } from '@/lib/commerce/local';
import { Container } from '@/components/ui/Container';
import { ProductGallery } from '@/components/products/ProductGallery';
import { ProductInfo } from '@/components/products/ProductInfo';
import { ProductDetails } from '@/components/products/ProductDetails';
import { ReviewSection } from '@/components/products/ReviewSection';
import { RelatedProducts } from '@/components/products/RelatedProducts';
import { toneFor } from '@/content/tones';
import { cn } from '@/lib/utils/cn';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, productSchema } from '@/lib/seo/schema';

type Params = Promise<{ slug: string }>;

/** Every product is known at build time, so every page prerenders. */
export function generateStaticParams() {
  return repo.getProducts().map((product) => ({ slug: product.slug }));
}

// Every address is known at build time, so any other one is a real 404.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = repo.getProduct(slug);
  if (!product) return {};

  return buildMetadata({
    title: product.name,
    description: product.shortDescription,
    path: `/product/${product.slug}`,
    // No `image`: the sibling opengraph-image.tsx draws a 1200×630 card and
    // Next wires it up. Pointing og:image at the photograph itself would hand
    // every social platform a 1024×1536 portrait to crop, and the crop lands
    // in the middle of the pack label.
  });
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = repo.getProduct(slug);
  if (!product) notFound();

  const category = repo.getCategories().find((entry) => entry.id === product.categoryId);
  const related = repo.getRelated(product.slug, 4);

  // Null for every product today, which is what keeps a rating out of the
  // structured data. Drop real reviews into content/reviews.ts and stars appear.
  const reviewSummary = repo.getReviewSummary(product.id);

  // Mirrors the visible breadcrumb below, including the category step.
  const trail = [
    { name: 'Shop', path: '/shop' },
    ...(category ? [{ name: category.name, path: `/shop/${category.slug}` }] : []),
    { name: product.name, path: `/product/${product.slug}` },
  ];

  return (
    <>
      <JsonLd data={[productSchema(product, reviewSummary), breadcrumbSchema(trail)]} />

      <div className={cn('grid lg:grid-cols-2', toneFor(product.categoryId))}>
      <div className="px-5 pt-5 sm:px-8 lg:col-start-1 lg:row-start-1">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-ink">
            <li>
              <Link href="/shop" className="underline-offset-4 hover:underline">
                Shop
              </Link>
            </li>
            {category ? (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link
                    href={`/shop/${category.slug}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {category.name}
                  </Link>
                </li>
              </>
            ) : null}
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {product.name}
            </li>
          </ol>
        </nav>

      </div>
      <div className="lg:col-start-1 lg:row-start-1 lg:pt-16">
        <ProductGallery images={product.images} tone={toneFor(product.categoryId)} />
      </div>
      <ProductInfo
        product={product}
        className="bg-paper px-5 pb-10 pt-7 sm:px-8 lg:col-start-2 lg:row-start-1 lg:px-14 lg:py-14"
      />
      </div>

      <Container size="wide" className="py-14 sm:py-20">
        <ProductDetails product={product} />
      </Container>

      {reviewSummary ? (
        <Container className="pb-16 sm:pb-20">
          <ReviewSection reviews={repo.getReviews(product.id)} summary={reviewSummary} />
        </Container>
      ) : null}

      <Container size="wide" className="pb-20 sm:pb-24">
        <RelatedProducts products={related} />
      </Container>
    </>
  );
}
