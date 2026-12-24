import Link from 'next/link';
import type { Product } from '@/lib/commerce/types';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductGrid } from '@/components/products/ProductGrid';

/** Chosen by hand in the catalogue, so it is called a pick and not a bestseller. */
export function Bestsellers({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className="border-t border-line py-14 sm:py-16">
      <Container>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <SectionHeading title="Our picks" />
          <Link href="/shop" className="font-medium text-accent underline underline-offset-4">
            View all products
          </Link>
        </div>
        <ProductGrid products={products.slice(0, 8)} columns={4} className="mt-7" />
      </Container>
    </section>
  );
}
