import type { MetadataRoute } from 'next';

import { absoluteUrl, IS_INDEXABLE } from '@/lib/seo/site';

/**
 * robots.txt.
 *
 * Every crawler is turned away until the store is genuinely open. Prices and
 * contact details are real now, but no payment provider is connected — and a
 * search result leading to a checkout that cannot charge anyone is a worse
 * outcome than a site that is briefly invisible. Clear `IS_PRELAUNCH` in
 * `lib/seo/site.ts` once Razorpay is live and the real rules below take over.
 */
export default function robots(): MetadataRoute.Robots {
  if (!IS_INDEXABLE) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Per-visitor pages and thin query results. Kept in step with
        // `app/sitemap.ts`, which lists none of them.
        disallow: ['/api/', '/cart', '/checkout', '/orders', '/search'],
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: absoluteUrl('/'),
  };
}
