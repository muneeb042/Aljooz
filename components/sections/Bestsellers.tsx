import type { Product } from '@/lib/commerce/types';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductGrid } from '@/components/products/ProductGrid';
import { Button } from '@/components/ui/Button';

export function Bestsellers({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className="border-y border-line bg-paper-deep/40 py-20 sm:py-24">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Most ordered"
            title="What people come back for."
          />
          <Button href="/shop" variant="ghost" size="sm">
            View all products →
          </Button>
        </div>
        <ProductGrid products={products.slice(0, 8)} columns={4} className="mt-12" />
      </Container>
    </section>
  );
}
