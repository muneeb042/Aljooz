'use client';

import { useCart } from '@/lib/cart/context';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/Button';
import type { Product, Variant } from '@/lib/commerce/types';

export function AddToCartButton({
  product,
  variant,
  quantity = 1,
  size = 'md',
  buttonVariant = 'primary',
  fullWidth,
  label = 'Add to Cart',
  onAdded,
  className,
}: {
  product: Product;
  variant: Variant;
  quantity?: number;
  size?: ButtonSize;
  buttonVariant?: ButtonVariant;
  fullWidth?: boolean;
  label?: string;
  /** Called after a successful add, for callers holding their own quantity. */
  onAdded?: () => void;
  className?: string;
}) {
  const { add } = useCart();
  const soldOut = variant.inventory <= 0;

  return (
    <Button
      size={size}
      variant={buttonVariant}
      fullWidth={fullWidth}
      className={className}
      disabled={soldOut}
      onClick={() => {
        add(product.id, variant.id, quantity);
        onAdded?.();
      }}
    >
      {soldOut ? 'Sold out' : label}
      <span className="sr-only">
        {soldOut ? '' : ` — ${product.name}, ${variant.label}`}
      </span>
    </Button>
  );
}
