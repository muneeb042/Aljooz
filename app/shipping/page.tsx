import type { Metadata } from 'next';
import { PolicyPage } from '@/components/editorial/PolicyPage';
import { FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_RATE, IS_DEMO_PRICING } from '@/content/pricing';
import { formatINR } from '@/lib/utils/format';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Shipping',
  description: 'How AL-JOOZ ships across India, what it costs, and how long it takes.',
  path: '/shipping',
});

export default function ShippingPage() {
  return (
    <PolicyPage
      eyebrow="Support"
      title="Shipping"
      lede="Everything is dispatched from Chadoora, Budgam, in Kashmir, and delivered across India."
      updatedAt="2026-08-22"
      sections={[
        {
          heading: 'Where we deliver',
          paragraphs: [
            'We deliver to addresses across India. We do not currently ship internationally.',
            'Some remote PIN codes are served by fewer couriers than others, which affects how long a parcel takes rather than whether it can be sent.',
          ],
        },
        {
          heading: 'What it costs',
          paragraphs: [
            `Orders of ${formatINR(FREE_SHIPPING_THRESHOLD)} and above ship free. Below that, a flat ${formatINR(FLAT_SHIPPING_RATE)} applies, shown at checkout before you pay.`,
            ...(IS_DEMO_PRICING
              ? [
                  'Note: this store is currently running on placeholder pricing, and the shipping rates above are placeholders too. They will be replaced with the real ones before launch.',
                ]
              : []),
          ],
        },
        {
          heading: 'How long it takes',
          paragraphs: [
            'Delivery times vary with the destination, and we would rather not print a figure we cannot hold to. Kashmir is a long way from most of India, and in winter the roads and flights out of the valley are genuinely unreliable.',
            'You will receive tracking when the parcel is handed to the courier. If it has not moved for several days, contact us with the order reference and we will chase it.',
          ],
        },
        {
          heading: 'How things are packed',
          paragraphs: [
            'Glass jars are double-wrapped and tins are sealed before they go into the outer box.',
          ],
          list: [
            'Photograph any damage before unpacking further — it is what a courier claim needs',
            'Nuts and oils travel better than they store; move them to an airtight container on arrival',
            'Raw honey may have set solid in transit in cold weather. That is normal, and warm water loosens it',
          ],
        },
        {
          heading: 'If something goes wrong',
          paragraphs: [
            'Damaged, missing or wrong items are handled through the returns policy. Get in touch with your order reference and photographs where relevant.',
          ],
        },
      ]}
    />
  );
}
