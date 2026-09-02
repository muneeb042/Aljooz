import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/commerce/types';
import { formatINR, discountPercent } from '@/lib/utils/format';
import { AddToCartButton } from '@/components/cart/AddToCartButton';
import { Rating } from '@/components/ui/Rating';
import { cn } from '@/lib/utils/cn';
import { repo } from '@/lib/commerce/local';

/**
 * The catalogue card.
 *
 * No star rating renders while the review set is empty — an invented average
 * would be the most damaging kind of placeholder on a store like this.
 */
export function ProductCard({
  product,
  priority = false,
  headingLevel = 3,
  className,
}: {
  product: Product;
  priority?: boolean;
  /**
   * The card sits under a section heading on the homepage (h2 "Most ordered",
   * so the card is h3) but directly under the page h1 on the shop, a category
   * and search. A fixed h3 skips a level there, which is what a screen-reader
   * user hears when they navigate by heading.
   */
  headingLevel?: 2 | 3;
  className?: string;
}) {
  const Heading = `h${headingLevel}` as const;
  const image = product.images[0];
  const variant = product.variants[0];
  const saving = discountPercent(variant.price, variant.compareAtPrice);
  const summary = repo.getReviewSummary(product.id);
  const soldOut = product.variants.every((v) => v.inventory <= 0);

  return (
    <article className={cn('group flex flex-col', className)}>
      <Link
        href={`/product/${product.slug}`}
        className="relative block overflow-hidden bg-paper-deep"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="relative aspect-4/5">
          <Image
            src={image.src}
            alt=""
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 45vw"
          // No blur placeholder. Next renders one as an inline SVG Gaussian
          // blur behind the image, which is cheap for one hero and expensive
          // across a grid — twenty of them cost ~800ms of style and layout on
          // a throttled phone, and that lands squarely on the LCP. The card
          // already sits on `bg-paper-deep`, which is a calmer placeholder
          // than a blurred thumbnail anyway.
            priority={priority}
            className={cn(
              'object-cover transition-transform duration-700 ease-[var(--ease-out-soft)]',
              'group-hover:scale-[1.04] motion-reduce:transform-none',
              image.isPlaceholder && 'object-contain p-4',
            )}
          />
        </div>

        {saving !== null && !soldOut ? (
          <span className="absolute left-0 top-3 bg-ink px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-paper">
            {saving}% off
          </span>
        ) : null}

        {/* Sighted visitors get no alt text — the card image is decorative here,
            with the product name carried by the link below — so a stock
            photograph has to say what it is on the card itself. */}
        {image.isStock && !soldOut ? (
          <span className="absolute bottom-0 left-0 bg-paper/85 px-2 py-1 text-[0.55rem] uppercase tracking-[0.14em] text-muted">
            Ingredient photo
          </span>
        ) : null}

        {soldOut ? (
          <span className="absolute inset-0 flex items-center justify-center bg-paper/75 text-xs uppercase tracking-[0.2em] text-ink">
            Sold out
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col pt-4">
        <Heading className="font-display text-lg leading-snug text-ink sm:text-xl">
          <Link href={`/product/${product.slug}`} className="transition-colors hover:text-gold-ink">
            {product.name}
          </Link>
        </Heading>

        <p className="mt-1 line-clamp-2 text-[0.8rem] leading-relaxed text-muted">
          {product.subtitle}
        </p>

        {summary ? <Rating value={summary.average} count={summary.total} className="mt-2" /> : null}

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-[0.95rem] tabular-nums text-ink">{formatINR(variant.price)}</span>
          {variant.compareAtPrice ? (
            <span className="text-xs tabular-nums text-muted line-through">
              {formatINR(variant.compareAtPrice)}
            </span>
          ) : null}
          <span className="ml-auto text-[0.7rem] uppercase tracking-[0.12em] text-muted">
            {variant.label}
          </span>
        </div>

        <AddToCartButton
          product={product}
          variant={variant}
          size="sm"
          buttonVariant="secondary"
          fullWidth
          className="mt-4"
        />
      </div>
    </article>
  );
}
