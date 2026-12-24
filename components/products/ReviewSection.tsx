import type { Review, ReviewSummary } from '@/lib/commerce/types';
import { Rating } from '@/components/ui/Rating';
import { formatDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

/** Real customer reviews. The product page leaves this out until there are some. */
export function ReviewSection({
  reviews,
  summary,
  className,
}: {
  reviews: Review[];
  summary: ReviewSummary;
  className?: string;
}) {
  return (
    <section aria-labelledby="reviews-heading" className={cn('scroll-mt-24', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 id="reviews-heading" className="font-display text-2xl text-ink sm:text-3xl">
          Reviews
        </h2>
        <Rating value={summary.average} count={summary.total} size="md" />
      </div>

      <ul className="mt-8 divide-y divide-line border-y border-line">
        {reviews.map((review) => (
          <li key={review.id} className="py-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Rating value={review.rating} />
              <span className="text-sm text-ink">{review.author}</span>
              {review.location ? (
                <span className="text-sm text-muted">{review.location}</span>
              ) : null}
              {review.verifiedPurchase ? (
                <span className="text-sm text-ink">
                  Verified purchase
                </span>
              ) : null}
              <span className="ml-auto text-sm text-muted">{formatDate(review.createdAt)}</span>
            </div>
            {review.title ? (
              <h3 className="mt-3 font-display text-lg text-ink">{review.title}</h3>
            ) : null}
            <p className="mt-2 text-base leading-relaxed text-muted">{review.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
