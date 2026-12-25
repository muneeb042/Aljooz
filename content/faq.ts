/**
 * Frequently asked questions.
 *
 * There is no confirmed dispatch schedule or courier, so nothing
 * here invents one. Charges live on /shipping, and the returns window on /returns.
 */

export interface FaqEntry {
  question: string;
  answer: string[];
}

export interface FaqGroup {
  id: string;
  title: string;
  entries: FaqEntry[];
}

export const faqGroups: FaqGroup[] = [
  {
    id: 'products',
    title: 'Products',
    entries: [
      {
        question: 'Is everything from Kashmir?',
        answer: [
          'Everything that grows in Kashmir is bought in Kashmir, including the walnuts, almonds, saffron, honey and rajma. Where something is not a Kashmiri crop, such as a spice blend or a perfume oil, its product page says so. Everything is packed in Chadoora, Budgam.',
        ],
      },
      {
        question: 'Why are your walnuts darker than the ones I usually buy?',
        answer: ['They have not been bleached. The natural colour is light brown and varies a little.'],
      },
      {
        question: 'My honey has turned solid. Is it still good?',
        answer: [
          'Yes. Raw honey sets in the cold. Stand the jar in warm water and it will loosen again.',
        ],
      },
      {
        question: 'Are your products certified organic?',
        answer: [
          'No. Some of our labels use the word organic, but we do not hold a certificate, so this site makes no organic claim.',
        ],
      },
      {
        question: 'How should I store what I buy?',
        answer: [
          'Each product page says how. In general, keep things cool, dry, out of the sun and airtight. Nuts and oils last longest in the fridge.',
        ],
      },
      {
        question: 'Do you sell in bulk?',
        answer: ['Contact us with what you need. What we can supply depends on the season.'],
      },
    ],
  },
  {
    id: 'orders',
    title: 'Orders and delivery',
    entries: [
      {
        question: 'Where do you deliver, and what does it cost?',
        answer: [
          'We deliver across India for one flat charge, with a minimum order. Both are shown at the top of every page and at checkout.',
        ],
      },
      {
        question: 'How long does delivery take?',
        answer: [
          'It depends on where you are. Parcels leave from Kashmir, and winter weather can slow them down.',
        ],
      },
      {
        question: 'Can I change or cancel an order?',
        answer: [
          'Yes, if it has not been sent yet. Contact us with your order reference as soon as you can. After that it is handled as a return.',
        ],
      },
      {
        question: 'What if something arrives damaged?',
        answer: [
          'Take photographs before you unpack any further, then contact us with your order reference.',
        ],
      },
      {
        question: 'Can I return something?',
        answer: [
          'You can return items that arrive damaged or wrong, and unopened items for a few days after delivery. Opened food and cosmetics cannot be returned. The returns page has the details.',
        ],
      },
    ],
  },
];

export const faqEntries: FaqEntry[] = faqGroups.flatMap((group) => group.entries);
