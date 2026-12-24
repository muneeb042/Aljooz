import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { CartView } from '@/components/cart/CartView';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Cart',
  description: 'Review the items in your AL-JOOZ cart before checkout.',
  path: '/cart',
  // A cart is per-visitor and never a landing page, but its links are worth
  // following back into the catalogue.
  noIndex: true,
});

export default function CartPage() {
  return (
    <Container className="py-8 sm:py-12">
      <SectionHeading
        as="h1"
        title="Cart"
      />
      <CartView />
    </Container>
  );
}
