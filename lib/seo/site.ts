import { IS_DEMO_PRICING } from '@/content/pricing';
import { IS_DEMO_BUSINESS_DETAILS, siteUrl } from '@/content/business';

export { siteUrl };

/**
 * True while any part of what the store publishes is still a placeholder.
 *
 * Two things are placeholders today: every price (`content/pricing.ts`) and
 * every business contact detail (`content/business.ts`). A human visitor is
 * told so by the announcement bar and the demo-payment notices. A crawler
 * reads neither, so this flag is what keeps invented prices out of Google's
 * index instead — it drives `noindex` on every page and a blanket disallow in
 * `app/robots.ts`.
 *
 * Turning it off is not a code change: replace the two content files, set both
 * source flags to false, and the site becomes indexable on its own.
 */
export const IS_DEMO_STORE = IS_DEMO_PRICING || IS_DEMO_BUSINESS_DETAILS;

/**
 * Resolve a site-relative path against the canonical origin.
 *
 * Structured data is read out of context by machines, so every URL inside it
 * has to be absolute — a relative one resolves against the crawler's own host.
 * Already-absolute URLs pass through untouched.
 */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return new URL(path, siteUrl).toString();
}
