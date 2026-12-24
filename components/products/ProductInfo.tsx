'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Product, Variant } from '@/lib/commerce/types';
import { formatINR, discountPercent } from '@/lib/utils/format';
import { DELIVERY_CHARGE, MINIMUM_ORDER_VALUE } from '@/content/pricing';
import { VariantSelector } from './VariantSelector';
import { QuantitySelector } from './QuantitySelector';
import { AddToCartButton } from '@/components/cart/AddToCartButton';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils/cn';

/**
 * Everything beside the gallery. The selected size lives here because price,
 * availability and the button all have to agree on it.
 */
export function ProductInfo({ product, className }: { product: Product; className?: string }) {
  const [variant, setVariant] = useState<Variant>(product.variants[0]);
  const [quantity, setQuantity] = useState(1);

  const saving = discountPercent(variant.price, variant.compareAtPrice);
  const soldOut = variant.inventory <= 0;
  const single = product.variants.length < 2;

  return (
    <div className={cn('flex flex-col', className)}>
      <h1 className="font-display text-3xl leading-tight text-ink sm:text-4xl">{product.name}</h1>
      <p className="mt-1 text-lg text-muted">
        {product.subtitle}
        {single ? `, ${variant.label}` : null}
      </p>

      <div data-testid="product-price" className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-3xl font-semibold tabular-nums text-ink">
          {formatINR(variant.price)}
        </span>
        {variant.compareAtPrice ? (
          <span className="text-lg tabular-nums text-muted line-through">
            {formatINR(variant.compareAtPrice)}
          </span>
        ) : null}
        {saving !== null && !soldOut ? <Badge>{saving}% off</Badge> : null}
      </div>
      <p className="mt-1 text-sm text-muted">Inclusive of all taxes</p>

      {variant.isDemoPricing ? (
        <p className="mt-3 rounded-md bg-gold/20 px-3 py-2 text-sm text-ink">
          This price is provisional. AL-JOOZ has not yet confirmed it for this size.
        </p>
      ) : null}

      <VariantSelector
        variants={product.variants}
        selectedId={variant.id}
        onSelect={(next) => setVariant(next)}
        className="mt-6"
      />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <QuantitySelector value={quantity} onChange={setQuantity} max={Math.max(1, variant.inventory)} />
        <AddToCartButton
          product={product}
          variant={variant}
          quantity={quantity}
          size="lg"
          // Back to one after each add, so a second add is not silently doubled.
          onAdded={() => setQuantity(1)}
          className="flex-1"
        />
      </div>

      {soldOut ? (
        <p className="mt-3 text-sm text-muted">
          This size is out of stock. {single ? null : 'Another size may still be available.'}
        </p>
      ) : null}

      <p className="mt-4 text-sm text-muted">
        {formatINR(DELIVERY_CHARGE)} delivery across India. Minimum order{' '}
        {formatINR(MINIMUM_ORDER_VALUE)}.{' '}
        <Link href="/shipping" className="underline underline-offset-4 hover:text-ink">
          Shipping
        </Link>{' '}
        and{' '}
        <Link href="/returns" className="underline underline-offset-4 hover:text-ink">
          returns
        </Link>
      </p>

      {product.warning ? (
        <p role="note" className="mt-5 border-l-4 border-gold bg-paper-deep px-4 py-3 text-ink">
          {product.warning}
        </p>
      ) : null}

      <div className="mt-6 space-y-4 border-t border-line pt-6 text-text">
        {product.description.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {product.highlights.length > 0 ? (
          <ul className="list-disc space-y-1 pl-5 marker:text-gold">
            {product.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
