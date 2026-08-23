import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { OrderConfirmation } from '@/components/checkout/OrderConfirmation';
import { repo } from '@/lib/commerce/local';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Order confirmation',
  description: 'Your AL-JOOZ order.',
  path: '/checkout/confirmation',
  noIndex: true,
  follow: false,
});

export default function ConfirmationPage() {
  // Passed from the server so the client can name what was ordered without
  // pulling the catalogue into its bundle.
  return (
    <Container className="py-14 sm:py-20">
      <OrderConfirmation products={repo.getProducts()} />
    </Container>
  );
}
