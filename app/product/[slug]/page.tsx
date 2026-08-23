import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { repo } from '@/lib/commerce/local';
import type { Product } from '@/lib/commerce/types';
import { Container } from '@/components/ui/Container';
import { Prose } from '@/components/ui/Prose';
import { ProductGallery } from '@/components/products/ProductGallery';
import { ProductInfo } from '@/components/products/ProductInfo';
import { ProductTabs, type ProductTab } from '@/components/products/ProductTabs';
import { ReviewSection } from '@/components/products/ReviewSection';
import { RelatedProducts } from '@/components/products/RelatedProducts';
import { FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_RATE, IS_DEMO_PRICING } from '@/content/pricing';
import { formatINR } from '@/lib/utils/format';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, productSchema } from '@/lib/seo/schema';

type Params = Promise<{ slug: string }>;

/** All eighteen products are known at build time, so all eighteen prerender. */
export function generateStaticParams() {
  return repo.getProducts().map((product) => ({ slug: product.slug }));
}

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

      <Container className="py-6 sm:py-10">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            <li>
              <Link href="/shop" className="transition-colors hover:text-ink">
                Shop
              </Link>
            </li>
            {category ? (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link
                    href={`/shop/${category.slug}`}
                    className="transition-colors hover:text-ink"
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

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-24">
            <ProductGallery images={product.images} />
          </div>
          <ProductInfo product={product} />
        </div>
      </Container>

      <Container className="pb-16 sm:pb-20">
        <ProductTabs tabs={tabsFor(product)} className="mt-4" />
      </Container>

      <Container className="pb-16 sm:pb-20">
        <ReviewSection
          reviews={repo.getReviews(product.id)}
          summary={repo.getReviewSummary(product.id)}
        />
      </Container>

      <Container className="pb-20 sm:pb-24">
        <RelatedProducts products={related} />
      </Container>
    </>
  );
}

/**
 * Description, Origin, How to Use, Storage and Shipping, plus Nutrition only
 * where the catalogue actually carries a nutrition table. An empty tab is
 * worse than a missing one.
 */
function tabsFor(product: Product): ProductTab[] {
  const tabs: ProductTab[] = [
    {
      id: 'description',
      label: 'Description',
      content: (
        <Prose>
          {product.description.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </Prose>
      ),
    },
    {
      id: 'origin',
      label: 'Origin',
      content: (
        <Prose>
          <p>{product.origin}</p>
        </Prose>
      ),
    },
  ];

  if (product.howToUse.length > 0) {
    tabs.push({
      id: 'how-to-use',
      label: 'How to Use',
      content: (
        <ul className="max-w-[68ch] space-y-3 text-[1.02rem] leading-[1.75] text-muted">
          {product.howToUse.map((step) => (
            <li key={step} className="flex gap-3">
              <span aria-hidden="true" className="mt-3 h-1 w-1 shrink-0 rounded-full bg-gold" />
              {step}
            </li>
          ))}
        </ul>
      ),
    });
  }

  if (product.nutrition && product.nutrition.length > 0) {
    tabs.push({
      id: 'nutrition',
      label: 'Nutrition',
      content: (
        <table className="w-full max-w-md text-sm">
          <caption className="sr-only">Nutritional information for {product.name}</caption>
          <tbody className="divide-y divide-line">
            {product.nutrition.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="py-2.5 text-left font-normal text-muted">
                  {row.label}
                </th>
                <td className="py-2.5 text-right tabular-nums text-ink">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    });
  }

  tabs.push(
    {
      id: 'storage',
      label: 'Storage',
      content: (
        <Prose>
          <p>{product.storage}</p>
        </Prose>
      ),
    },
    {
      id: 'shipping',
      label: 'Shipping',
      content: (
        <Prose>
          <p>
            Dispatched from Chadoora, Budgam, in Kashmir, and delivered across India. Orders of{' '}
            {formatINR(FREE_SHIPPING_THRESHOLD)} and above ship free; below that a flat{' '}
            {formatINR(FLAT_SHIPPING_RATE)} applies.
          </p>
          <p>
            Delivery times vary with the destination.{' '}
            <Link href="/shipping" className="underline underline-offset-4 hover:text-ink">
              Shipping and returns
            </Link>{' '}
            has the current schedule and the returns policy.
          </p>
          {IS_DEMO_PRICING ? (
            <p className="text-sm">
              Note: this store is running on placeholder pricing, and the shipping rates above are
              placeholders too.
            </p>
          ) : null}
        </Prose>
      ),
    },
  );

  return tabs;
}
