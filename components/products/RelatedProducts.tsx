import type { Product } from '@/lib/commerce/types';
import { ProductGrid } from './ProductGrid';
import { cn } from '@/lib/utils/cn';

/**
 * The range is eighteen products deep, so "related" is a genuine suggestion
 * rather than an algorithm — the repository fills from the same category, then
 * the same group. See `getRelated`.
 */
export function RelatedProducts({
  products,
  className,
}: {
  products: Product[];
  className?: string;
}) {
  if (products.length === 0) return null;

  return (
    <section aria-label="You may also like" className={cn(className)}>
      <p className="mb-3 text-[0.7rem] uppercase tracking-[0.22em] text-gold-ink">
        More from the range
      </p>
      <h2 className="font-display text-2xl text-ink sm:text-3xl">You may also like</h2>
      <ProductGrid products={products} columns={4} className="mt-8" />
    </section>
  );
}
