import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { CheckoutClosed } from '@/components/checkout/CheckoutClosed';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { getCheckoutMode } from '@/lib/payments/provider';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Checkout',
  description: 'Complete your AL-JOOZ order.',
  path: '/checkout',
  noIndex: true,
  follow: false,
});

// Whether a payment provider is configured is a fact about the running
// deployment, not about the build, so this page is never prerendered.
export const dynamic = 'force-dynamic';

export default function CheckoutPage() {
  const mode = getCheckoutMode();

  return (
    <Container className="py-8 sm:py-12">
      <SectionHeading
        as="h1"
        title="Checkout"
      />
      {mode === 'closed' ? <CheckoutClosed /> : <CheckoutForm paymentMode={mode} />}
    </Container>
  );
}
