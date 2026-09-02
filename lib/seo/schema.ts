import type { Category, Product, ReviewSummary } from '@/lib/commerce/types';
import type { JournalArticle } from '@/content/journal';
import type { FaqEntry } from '@/content/faq';
import { articleImage } from '@/lib/journal';
import { business, IS_DEMO_BUSINESS_DETAILS } from '@/content/business';
import { absoluteUrl } from './site';

/* ---------------------------------------------------------------------------
 * JSON-LD structured data.
 *
 * Everything here is read by machines and shown in search results, so it is
 * held to a stricter standard than page copy: a rich result that says
 * "4.8 stars" or "Organic" is a claim AL-JOOZ is making in public, not prose a
 * reader can weigh. Three rules follow, and `tests/schema.test.ts` enforces
 * all three:
 *
 *   1. No `aggregateRating` and no `review` until real reviews exist.
 *   2. No unverified claim — organic, lab-tested, non-GMO, chemical-free —
 *      anywhere in the output, however AL-JOOZ words it on the pack.
 *   3. No business contact detail while `IS_DEMO_BUSINESS_DETAILS` is true.
 *
 * Prices are a fourth: they are demo values, and `IS_DEMO_STORE` keeps the
 * whole site out of the index until they are real. See `lib/seo/site.ts`.
 * ------------------------------------------------------------------------- */

export type JsonLd = Record<string, unknown>;

/** A step in a breadcrumb trail, site-relative. */
export interface Crumb {
  name: string;
  path: string;
}

const BRAND: JsonLd = { '@type': 'Brand', name: business.name };

/** Strip the keys we set to `undefined` so they never reach the serialiser. */
function compact(value: JsonLd): JsonLd {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined));
}

/**
 * Who AL-JOOZ is.
 *
 * Contact points, postal address and social profiles are all still
 * placeholders, so this deliberately publishes none of them — an Organization
 * with a bouncing email is worse than one with no email. Fill in
 * `content/business.ts`, flip `IS_DEMO_BUSINESS_DETAILS`, and they appear.
 */
export function organizationSchema(): JsonLd {
  const confirmed = !IS_DEMO_BUSINESS_DETAILS;
  const socials: string[] = confirmed
    ? Object.values(business.social).filter((url) => url.length > 0)
    : [];

  return compact({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': absoluteUrl('/#organization'),
    name: business.name,
    legalName: business.legalName,
    url: absoluteUrl('/'),
    slogan: business.tagline,
    description: `${business.name} packs and markets Kashmiri dry fruits, saffron, honey, kahwa and traditional preparations from Chadoora in Budgam.`,
    logo: absoluteUrl('/opengraph-image'),
    sameAs: socials.length > 0 ? socials : undefined,
    contactPoint: confirmed
      ? {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          email: business.email,
          telephone: business.phone,
          areaServed: 'IN',
          availableLanguage: ['en', 'ur', 'hi'],
        }
      : undefined,
    address: confirmed
      ? {
          '@type': 'PostalAddress',
          streetAddress: business.address.line1,
          addressLocality: business.address.line2,
          addressRegion: business.address.state,
          postalCode: business.address.pincode,
          addressCountry: 'IN',
        }
      : undefined,
  });
}

/** The site itself, plus the search endpoint that really exists at /search. */
export function websiteSchema(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    name: business.name,
    url: absoluteUrl('/'),
    publisher: { '@id': absoluteUrl('/#organization') },
    inLanguage: 'en-IN',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${absoluteUrl('/search')}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * One Product, priced per variant.
 *
 * `summary` is whatever `repo.getReviewSummary(product.id)` returns — null
 * today for every product, which is exactly why no rating is emitted. Pass a
 * real summary and the rating appears; nothing else has to change.
 */
export function productSchema(product: Product, summary: ReviewSummary | null): JsonLd {
  const url = absoluteUrl(`/product/${product.slug}`);

  const offers = product.variants.map((variant) => ({
    '@type': 'Offer',
    url,
    sku: variant.sku,
    name: variant.label,
    price: variant.price,
    priceCurrency: 'INR',
    availability:
      variant.inventory > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@id': absoluteUrl('/#organization') },
  }));

  return compact({
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: product.shortDescription,
    // The gallery is the product; photographs beat a single hero for Google too.
    // Placeholders and stock ingredient photographs are both withheld: `image`
    // on a Product is read as a picture of the thing being sold, and a rich
    // result showing someone else's honey jar is exactly the kind of quiet
    // misrepresentation the rules at the top of this file exist to prevent.
    image: product.images
      .filter((image) => !image.isPlaceholder && !image.isStock)
      .map((image) => absoluteUrl(image.src)),
    sku: product.variants[0]?.sku,
    brand: BRAND,
    countryOfOrigin: 'IN',
    url,
    offers,
    // Emitted only once real reviews exist. See the rules at the top of this file.
    aggregateRating: summary
      ? {
          '@type': 'AggregateRating',
          ratingValue: summary.average,
          reviewCount: summary.total,
          bestRating: 5,
          worstRating: 1,
        }
      : undefined,
  });
}

/** A category listing, as an ItemList of the products actually on the page. */
export function categorySchema(category: Category, products: Product[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.name,
    description: category.description,
    url: absoluteUrl(`/shop/${category.slug}`),
    isPartOf: { '@id': absoluteUrl('/#website') },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: product.name,
        url: absoluteUrl(`/product/${product.slug}`),
      })),
    },
  };
}

export function breadcrumbSchema(trail: Crumb[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

/**
 * A journal article.
 *
 * The author is the organization, not a person. Nobody at AL-JOOZ was named as
 * the writer, and inventing a byline would be the same failure as inventing a
 * review — see the note at the top of `content/journal/types.ts`.
 */
export function articleSchema(article: JournalArticle): JsonLd {
  const image = articleImage(article);
  const url = absoluteUrl(`/journal/${article.slug}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    articleSection: article.category,
    mainEntityOfPage: url,
    url,
    image: [absoluteUrl(image.src)],
    author: { '@type': 'Organization', name: business.name, url: absoluteUrl('/') },
    publisher: { '@id': absoluteUrl('/#organization') },
    inLanguage: 'en-IN',
  };
}

/** The FAQ page. Answers are multi-paragraph, so they join into one string. */
export function faqSchema(entries: FaqEntry[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entries.map((entry) => ({
      '@type': 'Question',
      name: entry.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: entry.answer.join(' '),
      },
    })),
  };
}
