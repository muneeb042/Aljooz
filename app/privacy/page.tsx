import type { Metadata } from 'next';
import { PolicyPage } from '@/components/editorial/PolicyPage';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Privacy',
  description: 'What AL-JOOZ collects, why, and what it does not do with it.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy"
      lede="What this site collects, why it needs it, and what it does not do."
      updatedAt="2026-12-25"
      sections={[
        {
          heading: 'What we collect',
          list: [
            'Order details: name, delivery address, phone number and email, given at checkout',
            'An email address, if you subscribe to the newsletter',
            'Your cart, which is stored in your own browser and never sent to us until you place an order',
          ],
          paragraphs: [
            'We do not collect or store card, UPI or bank details. Payment details are entered on the payment provider’s own page and never reach this site.',
          ],
        },
        {
          heading: 'Why we need it',
          paragraphs: [
            'Delivery details exist so a parcel can reach you and so a courier can call if they cannot find the address. Your email is used for the order confirmation, and for the newsletter only if you asked for it.',
            'We do not sell, rent or trade personal information to anybody.',
          ],
        },
        {
          heading: 'What is stored in your browser',
          list: [
            'Your cart, in localStorage, so it survives closing the tab',
            'A cookie that remembers an unpaid order for an hour, so that ordering again frees the packs it was holding',
          ],
          paragraphs: [
            'Neither is shared with any third party. Clearing your browser data removes both.',
          ],
        },
        {
          heading: 'Who else sees your data',
          list: [
            'The courier that delivers the parcel, which needs your address and phone number',
            'The payment provider that processes the transaction',
            'The hosting and database providers that run this site and store its orders',
            'The email service that sends your order emails',
          ],
          paragraphs: [
            'Each is given only what it needs to do its part of the job.',
          ],
        },
        {
          heading: 'How long we keep it',
          paragraphs: [
            'Order records are kept for as long as tax and accounting rules require. Newsletter subscriptions are kept until you unsubscribe.',
          ],
        },
        {
          heading: 'Your choices',
          paragraphs: [
            'You can ask what we hold about you, ask for it to be corrected, or ask for it to be deleted where we are not required to keep it. Contact us and say which.',
          ],
        },
      ]}
    />
  );
}
