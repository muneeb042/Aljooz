'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { CartLineView } from '@/lib/commerce/types';
import { formatINR } from '@/lib/utils/format';
import { QuantitySelector } from '@/components/products/QuantitySelector';
import { MAX_QUANTITY_PER_LINE } from '@/lib/cart/reducer';

export function CartItem({
  line,
  onQuantityChange,
  onRemove,
  compact = false,
}: {
  line: CartLineView;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
  compact?: boolean;
}) {
  const image = line.product.images[0];

  return (
    <li className="flex gap-4 py-5">
      <Link
        href={`/product/${line.product.slug}`}
        className="relative block shrink-0 overflow-hidden bg-paper-deep"
        style={{ width: compact ? 72 : 96, height: compact ? 90 : 120 }}
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={image.src}
          alt=""
          fill
          sizes="96px"
          className="object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/product/${line.product.slug}`}
              className="font-display text-lg leading-snug text-ink hover:text-gold-ink"
            >
              {line.product.name}
            </Link>
            <p className="mt-0.5 text-xs uppercase tracking-[0.12em] text-muted">
              {line.variant.label}
            </p>
          </div>
          <p className="shrink-0 text-sm tabular-nums text-ink">{formatINR(line.lineTotal)}</p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <QuantitySelector
            size="sm"
            value={line.quantity}
            onChange={onQuantityChange}
            max={Math.min(MAX_QUANTITY_PER_LINE, Math.max(1, line.variant.inventory))}
            label={`Quantity of ${line.product.name}, ${line.variant.label}`}
          />
          <button
            type="button"
            onClick={onRemove}
            className="text-xs uppercase tracking-[0.12em] text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            Remove
            <span className="sr-only">
              {' '}
              {line.product.name}, {line.variant.label}
            </span>
          </button>
        </div>
      </div>
    </li>
  );
}
