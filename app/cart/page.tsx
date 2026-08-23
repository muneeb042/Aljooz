import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GoldRule } from '@/components/brand/GoldRule';
import { CartView } from '@/components/cart/CartView';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Cart',
  description: 'Review the items in your AL-JOOZ basket before checkout.',
  path: '/cart',
  // A cart is per-visitor and never a landing page, but its links are worth
  // following back into the catalogue.
  noIndex: true,
});

export default function CartPage() {
  return (
    <Container className="py-12 sm:py-16">
      <SectionHeading
        as="h1"
        eyebrow="Your basket"
        title="Cart"
        description="Sizes and quantities can be changed here. Nothing is charged until checkout."
      />
      <GoldRule className="my-10" />
      <CartView />
    </Container>
  );
}
