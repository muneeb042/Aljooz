import Link from 'next/link';
import type { Product } from '@/lib/commerce/types';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductGrid } from '@/components/products/ProductGrid';

/** Chosen by hand in the catalogue, so it is called a pick and not a bestseller. */
export function Bestsellers({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className="py-16 sm:py-24">
      <Container size="wide">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <SectionHeading title="Our picks" />
          <Link href="/shop" className="text-lg font-semibold text-accent underline underline-offset-4">
            View all products
          </Link>
        </div>
        <ProductGrid products={products.slice(0, 8)} columns={4} className="mt-7 sm:mt-10" />
      </Container>
    </section>
  );
}
