import type { Metadata } from 'next';
import { PolicyPage } from '@/components/editorial/PolicyPage';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Returns',
  description: 'What can and cannot be returned to AL-JOOZ, and how to raise a problem.',
  path: '/returns',
});

export default function ReturnsPage() {
  return (
    <PolicyPage
      eyebrow="Support"
      title="Returns"
      lede="Food and cosmetics that have been opened cannot be resold, so returns here are narrower than for most things you buy online."
      updatedAt="2026-08-22"
      sections={[
        {
          heading: 'What we will always take back',
          list: [
            'Anything that arrives damaged, leaking or broken',
            'Anything that is not what you ordered',
            'Anything that is past, or close to, the date on the pack when it reaches you',
            'Unopened items with their seal intact, raised with us shortly after delivery',
          ],
        },
        {
          heading: 'What we cannot take back',
          paragraphs: [
            'Opened food and opened cosmetics cannot be returned. This is not a preference; once a seal is broken there is no way for us to know how something has been stored, and no way to sell it to anyone else.',
            'Natural variation is not a fault. Raw honey crystallises, walnut kernels vary in colour between batches, and saffron threads differ in length. Those are the products behaving as described.',
          ],
        },
        {
          heading: 'How to raise a problem',
          list: [
            'Contact us with your order reference',
            'Send photographs of the outer box, the packaging and the item, before unpacking further',
            'Tell us whether you would prefer a replacement or a refund',
          ],
          paragraphs: [
            'Once a return is agreed we will tell you whether the item needs to come back to us; for damaged food it usually does not.',
          ],
        },
        {
          heading: 'Refunds',
          paragraphs: [
            'Approved refunds go back to the original payment method. How long that takes after we issue it is down to your bank or payment provider rather than us.',
            'Cash-on-delivery orders are refunded by bank transfer, which needs account details from you.',
          ],
        },
        {
          heading: 'Your statutory rights',
          paragraphs: [
            'Nothing on this page limits any right you have under Indian consumer law.',
          ],
        },
      ]}
    />
  );
}
