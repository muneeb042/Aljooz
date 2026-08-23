import type { Metadata } from 'next';
import { PolicyPage } from '@/components/editorial/PolicyPage';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Terms',
  description: 'The terms on which AL-JOOZ sells through this site.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <PolicyPage
      eyebrow="Legal"
      title="Terms"
      lede="The terms on which orders are accepted and goods are sold through this site."
      updatedAt="2026-08-22"
      sections={[
        {
          heading: 'Who you are buying from',
          paragraphs: [
            'Goods on this site are packed and marketed by AL-JOOZ, Briar Gund, Chadoora, Budgam, Jammu and Kashmir, India.',
          ],
        },
        {
          heading: 'Orders',
          paragraphs: [
            'Placing an order is an offer to buy. A contract is formed when we accept it and dispatch the goods, not when the order is submitted.',
            'We may decline an order — for example where an item has sold out between your order and our packing it, or where a delivery address cannot be served. If we do, anything already paid is refunded in full.',
          ],
        },
        {
          heading: 'Prices and payment',
          paragraphs: [
            'Prices are in Indian rupees and include applicable taxes. Shipping is shown separately at checkout before you pay.',
            'We may change prices at any time, but never for an order already accepted.',
          ],
        },
        {
          heading: 'Natural products vary',
          paragraphs: [
            'Everything sold here is an agricultural product, and it is not uniform. Colour, size, texture and flavour differ between harvests and between batches — raw honey crystallises, walnut kernels vary in shade, saffron threads differ in length.',
            'Photographs show a representative pack rather than the exact one you will receive. Variation of this kind is a property of the product, not a defect.',
          ],
        },
        {
          heading: 'Allergens and use',
          paragraphs: [
            'This range includes tree nuts and is packed in premises that handle tree nuts. Check the pack before eating if you have an allergy.',
            'Nothing sold here is a medicine, and nothing on this site is medical advice. Descriptions are of the food, not of what it will do for you.',
          ],
        },
        {
          heading: 'Delivery and returns',
          paragraphs: [
            'Delivery is covered by the shipping page and returns by the returns page. Both form part of these terms.',
          ],
        },
        {
          heading: 'Content on this site',
          paragraphs: [
            'The AL-JOOZ name, marks, photography and written content belong to AL-JOOZ. Please do not reproduce them commercially without permission.',
          ],
        },
        {
          heading: 'Law',
          paragraphs: [
            'These terms are governed by the laws of India, and disputes fall to the courts of Jammu and Kashmir.',
          ],
        },
      ]}
    />
  );
}
