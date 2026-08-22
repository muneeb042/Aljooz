import type { Review } from '@/lib/commerce/types';

/* ---------------------------------------------------------------------------
 * Customer reviews.
 *
 * This array ships EMPTY on purpose. AL-JOOZ has no collected reviews yet, and
 * inventing them would put fabricated ratings in front of customers and into
 * Google's rich results. The review UI, the empty state and the schema.org
 * output all handle a zero-review catalogue correctly — drop real reviews in
 * here and the whole site starts showing ratings.
 * ------------------------------------------------------------------------- */
export const reviews: Review[] = [];
