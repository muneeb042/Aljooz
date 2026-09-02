import type { Metadata } from 'next';

import { business } from '@/content/business';
import { IS_INDEXABLE } from './site';

/* ---------------------------------------------------------------------------
 * Page metadata.
 *
 * One builder so that every page gets the same treatment: a canonical URL, an
 * Open Graph card, a Twitter card and the right robots directive. Pages used
 * to spell this out individually and quietly diverged — several had a canonical
 * and no Open Graph image at all.
 * ------------------------------------------------------------------------- */

export interface PageImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface PageMetadataOptions {
  /** Omit on the homepage, which keeps the root layout's default title. */
  title?: string;
  description: string;
  /** Canonical path, site-relative and without a trailing slash: '/shop/saffron'. */
  path: string;
  /** Falls back to the site-wide card rendered by `app/opengraph-image.tsx`. */
  image?: PageImage;
  type?: 'website' | 'article';
  /** ISO date, articles only. */
  publishedTime?: string;
  /**
   * Keep this page out of the index whatever the store mode — a cart, a
   * checkout or a result page for an arbitrary query.
   */
  noIndex?: boolean;
  /** Still worth following the links on a page we do not want indexed. */
  follow?: boolean;
}

export function buildMetadata({
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
  noIndex = false,
  follow = true,
}: PageMetadataOptions): Metadata {
  // The site stays out of search results until its content is real AND its
  // checkout can take money. A visitor is warned by the announcement bar and
  // the checkout notice; a crawler reads neither, so this is the only thing
  // standing between an unpayable order and a Google shopping result.
  const index = !noIndex && IS_INDEXABLE;
  const ogTitle = title ? `${title} · ${business.name}` : `${business.name} — ${business.tagline}`;

  // `openGraph.type` is a discriminated union in Next's types, so the article
  // and website shapes have to be built separately rather than spread together.
  const shared = {
    title: ogTitle,
    description,
    url: path,
    siteName: business.name,
    locale: 'en_IN',
    ...(image ? { images: [image] } : {}),
  };

  return {
    // The key has to be absent, not undefined: an explicit `title: undefined`
    // overrides the root layout's default rather than falling through to it,
    // and the homepage shipped with no <title> at all.
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    robots: { index, follow: index ? true : follow },
    openGraph:
      type === 'article'
        ? { ...shared, type: 'article', publishedTime, authors: [business.name] }
        : { ...shared, type: 'website' },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description,
      ...(image ? { images: [image.url] } : {}),
    },
  };
}
