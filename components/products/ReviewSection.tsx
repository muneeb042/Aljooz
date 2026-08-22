import type { Review, ReviewSummary } from '@/lib/commerce/types';
import { Rating } from '@/components/ui/Rating';
import { formatDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

/**
 * Reviews, honestly.
 *
 * AL-JOOZ has no reviews yet, so this ships empty and says so. No average, no
 * distribution bars, no "0.0 out of 5", and nothing that a shopper could read
 * as a rating. The moment real reviews exist the summary appears on its own.
 */
export function ReviewSection({
  reviews,
  summary,
  className,
}: {
  reviews: Review[];
  summary: ReviewSummary | null;
  className?: string;
}) {
  return (
    <section aria-labelledby="reviews-heading" className={cn('scroll-mt-24', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 id="reviews-heading" className="font-display text-2xl text-ink sm:text-3xl">
          Reviews
        </h2>
        {summary ? <Rating value={summary.average} count={summary.total} size="md" /> : null}
      </div>

      {summary === null || reviews.length === 0 ? (
        <div className="mt-6 border border-line bg-paper-deep/40 px-6 py-10 text-center">
          <p className="font-display text-xl text-ink">No reviews yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            AL-JOOZ is new online, and we would rather show you nothing than show you reviews we
            wrote ourselves. If you have bought from us, we would be glad to hear from you.
          </p>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {reviews.map((review) => (
            <li key={review.id} className="py-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Rating value={review.rating} />
                <span className="text-sm text-ink">{review.author}</span>
                {review.location ? (
                  <span className="text-xs text-muted">{review.location}</span>
                ) : null}
                {review.verifiedPurchase ? (
                  <span className="text-[0.65rem] uppercase tracking-[0.12em] text-chinar">
                    Verified purchase
                  </span>
                ) : null}
                <span className="ml-auto text-xs text-muted">{formatDate(review.createdAt)}</span>
              </div>
              {review.title ? (
                <h3 className="mt-3 font-display text-lg text-ink">{review.title}</h3>
              ) : null}
              <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{review.body}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
