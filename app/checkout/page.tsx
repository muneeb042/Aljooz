import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GoldRule } from '@/components/brand/GoldRule';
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
    <Container className="py-12 sm:py-16">
      <SectionHeading
        as="h1"
        eyebrow="Almost there"
        title="Checkout"
        description="Delivery details and payment. Your order is confirmed on the next page."
      />
      <GoldRule className="my-10" />
      {mode === 'closed' ? <CheckoutClosed /> : <CheckoutForm paymentMode={mode} />}
    </Container>
  );
}
