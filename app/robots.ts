import type { MetadataRoute } from 'next';

import { absoluteUrl, IS_DEMO_STORE } from '@/lib/seo/site';

/**
 * robots.txt.
 *
 * While the store is in demo mode every crawler is turned away outright. The
 * prices are placeholders and the contact details are unconfirmed; a Google
 * shopping result quoting an invented price is a far worse outcome than a site
 * that is briefly invisible. Replace `content/pricing.ts` and
 * `content/business.ts`, clear both demo flags, and the real rules below take
 * over with no further change.
 */
export default function robots(): MetadataRoute.Robots {
  if (IS_DEMO_STORE) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Per-visitor pages and thin query results. Kept in step with
        // `app/sitemap.ts`, which lists none of them.
        disallow: ['/api/', '/cart', '/checkout', '/search'],
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: absoluteUrl('/'),
  };
}
