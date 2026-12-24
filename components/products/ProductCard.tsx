import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/commerce/types';
import { formatINR, discountPercent } from '@/lib/utils/format';
import { AddToCartButton } from '@/components/cart/AddToCartButton';
import { Badge } from '@/components/ui/Badge';
import { Rating } from '@/components/ui/Rating';
import { cn } from '@/lib/utils/cn';
import { repo } from '@/lib/commerce/local';
import { toneFor } from '@/content/tones';

/** The catalogue card. No stars show until there are real reviews. */
export function ProductCard({
  product,
  priority = false,
  headingLevel = 3,
  className,
}: {
  product: Product;
  priority?: boolean;
  /**
   * h3 under a section heading, as on the home page; h2 directly under a page
   * title, as on the shop. A fixed level would skip one on the shop pages.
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
        className={cn('relative block overflow-hidden', toneFor(product.categoryId))}
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="relative aspect-4/5">
          <Image
            src={image.src}
            alt=""
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 45vw"
            // No blur placeholder: across a grid of twenty it costs a phone
            // about 800ms of layout, and the tile is already the photograph's
            // own ground colour.
            priority={priority}
            className={cn('object-cover transition-transform duration-500 ease-out-soft group-hover:scale-104', image.isPlaceholder && 'object-contain p-4')}
          />
        </div>

        {saving !== null && !soldOut ? (
          <Badge className="absolute left-3 top-3">{saving}% off</Badge>
        ) : null}

        {/* The image has no alt text here, so a photograph of the ingredient
            rather than the pack has to say so on the card. */}
        {image.isStock && !soldOut ? (
          <span className="absolute bottom-0 left-0 bg-paper px-2 py-1 text-xs text-muted">
            Ingredient photo
          </span>
        ) : null}

        {soldOut ? (
          <span className="absolute inset-0 flex items-center justify-center bg-paper/75 font-medium text-ink">
            Sold out
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col pt-3">
        <Heading className="font-display text-lg leading-tight text-ink sm:text-2xl">
          <Link href={`/product/${product.slug}`} className="underline-offset-4 hover:underline">
            {product.name}
          </Link>
        </Heading>

        <p className="mt-0.5 text-sm text-muted">{variant.label}</p>

        {summary ? <Rating value={summary.average} count={summary.total} className="mt-2" /> : null}

        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
          <span className="text-lg font-bold tabular-nums text-ink sm:text-xl">
            {formatINR(variant.price)}
          </span>
          {variant.compareAtPrice ? (
            <span className="text-sm tabular-nums text-muted line-through">
              {formatINR(variant.compareAtPrice)}
            </span>
          ) : null}
        </div>

        <AddToCartButton
          product={product}
          variant={variant}
          size="sm"
          buttonVariant="secondary"
          fullWidth
          className="mt-3"
        />
      </div>
    </article>
  );
}
