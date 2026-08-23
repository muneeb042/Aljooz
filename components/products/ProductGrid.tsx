import type { Product } from '@/lib/commerce/types';
import { ProductCard } from './ProductCard';
import { cn } from '@/lib/utils/cn';

/**
 * Two columns on mobile, up to four on desktop. The first row is marked
 * priority so the largest contentful image is not lazy-loaded.
 */
export function ProductGrid({
  products,
  columns = 4,
  priorityCount = 0,
  headingLevel = 3,
  className,
}: {
  products: Product[];
  columns?: 2 | 3 | 4;
  priorityCount?: number;
  /** Passed to every card — see the note on `ProductCard`. */
  headingLevel?: 2 | 3;
  className?: string;
}) {
  const columnClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
  } as const;

  return (
    <div className={cn('grid gap-x-5 gap-y-10 sm:gap-x-7 sm:gap-y-12', columnClasses[columns], className)}>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={index < priorityCount}
          headingLevel={headingLevel}
        />
      ))}
    </div>
  );
}
