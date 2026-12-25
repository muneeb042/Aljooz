import { IS_DEMO_PRICING } from '@/content/pricing';
import { getCheckoutMode } from '@/lib/payments/provider';
import { IS_DEMO_BUSINESS_DETAILS, siteUrl } from '@/content/business';

export { siteUrl };

/**
 * True while any part of what the store publishes is still a placeholder.
 *
 * Two things could be placeholders: every price (`content/pricing.ts`) and
 * every business contact detail (`content/business.ts`). Both are real as of
 * 2026-09-02, so this is now false. A human visitor is told about anything
 * still provisional by the announcement bar and the demo-payment notices; a
 * crawler reads neither, which is why `IS_INDEXABLE` below exists.
 */
export const IS_DEMO_STORE = IS_DEMO_PRICING || IS_DEMO_BUSINESS_DETAILS;

/**
 * True until the checkout charges real money. It follows the checkout, so the
 * notice, the search engines and the payments all change together.
 *
 * Read when the site is built: deploy again after changing `PAYMENTS_MODE`.
 */
export const IS_PRELAUNCH = getCheckoutMode() !== 'live';

/** The one gate on search-engine visibility: real content AND a live checkout. */
export const IS_INDEXABLE = !IS_DEMO_STORE && !IS_PRELAUNCH;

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
