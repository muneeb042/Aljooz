/**
 * Frequently asked questions.
 *
 * Answers stay general where the fact is not yet known — there is no confirmed
 * dispatch schedule, courier or returns window, so nothing here invents one.
 * Rates and timelines live on /shipping, which is the single place to update
 * when the real ones arrive.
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
    title: 'The products',
    entries: [
      {
        question: 'Is everything really from Kashmir?',
        answer: [
          'Everything grown in Kashmir is sourced in Kashmir — the walnuts, almonds, saffron, honey, kahwa and rose preparations. Where an item is not a Kashmiri crop, such as a spice blend or an attar, the product page says so rather than letting the brand name imply otherwise.',
          'Every pack is filled and sealed at Chadoora in Budgam.',
        ],
      },
      {
        question: 'Why are your walnut kernels darker than the ones I usually buy?',
        answer: [
          'Because they have not been bleached. Commercial kernels are often treated to a uniform pale colour; ours are left as they came out of the shell, which means a natural light-brown that varies between batches.',
        ],
      },
      {
        question: 'Why does my honey look different from the last jar?',
        answer: [
          'Raw honey changes with the season and with the blossom it came from, and it crystallises in the cold. Colour, thickness and flavour shifting between jars is what unheated honey does. Standing the jar in warm water will loosen it again.',
        ],
      },
      {
        question: 'Is the saffron whole or powdered?',
        answer: [
          'Whole stigmas, always. Powder is where saffron is most easily adulterated, and whole threads let you judge the colour and aroma yourself. There is a short guide to that in the journal.',
        ],
      },
      {
        question: 'How should I store what I buy?',
        answer: [
          'Every product page carries storage instructions specific to that item. As a rule: cool, dry, out of direct sunlight, and airtight once opened. Nuts and oils keep longest refrigerated.',
        ],
      },
      {
        question: 'Do you sell wholesale or in bulk?',
        answer: [
          'Get in touch and say what you need. The range is small and packed in small batches, so larger quantities depend on the season.',
        ],
      },
    ],
  },
  {
    id: 'orders',
    title: 'Orders and delivery',
    entries: [
      {
        question: 'Where do you deliver?',
        answer: [
          'Across India. Orders are dispatched from Chadoora, Budgam, in Kashmir.',
        ],
      },
      {
        question: 'What does delivery cost, and how long does it take?',
        answer: [
          'A flat delivery charge applies to every order, and there is a minimum order value. Both are stated in the bar at the top of every page, shown again at checkout, and set out in full on the shipping page. Delivery times vary with the destination — the valley is a long way from most of India, and winter weather can add to it.',
        ],
      },
      {
        question: 'Can I change or cancel an order?',
        answer: [
          'If it has not been dispatched, yes — contact us with your order reference as soon as you can. Once a parcel has left, it has to be handled as a return.',
        ],
      },
      {
        question: 'How is fragile packaging handled?',
        answer: [
          'Glass is double-wrapped and tins are sealed before they go into the outer box. If something arrives damaged, photograph it before unpacking further and contact us.',
        ],
      },
    ],
  },
  {
    id: 'payments',
    title: 'Payments and returns',
    entries: [
      {
        question: 'What payment methods do you accept?',
        answer: [
          'UPI, cards, net banking, wallets and cash on delivery. Card and UPI details are entered on the payment provider’s own secure page — never on this site.',
        ],
      },
      {
        question: 'Can I return something?',
        answer: [
          'Food and cosmetics that have been opened cannot be resold, so returns are limited to items that arrive damaged, wrong or unopened. The returns page sets out what applies.',
        ],
      },
      {
        question: 'Do you have a shop I can visit?',
        answer: [
          'AL-JOOZ packs and markets from Chadoora in Budgam. Get in touch before travelling — this is a packing address, not a shopfront.',
        ],
      },
    ],
  },
  {
    id: 'reviews',
    title: 'Reviews and trust',
    entries: [
      {
        question: 'Why are there no reviews on your products?',
        answer: [
          'Because nobody has left one yet. We would rather show an empty review section than reviews we wrote ourselves, so the section stays empty until real ones arrive.',
        ],
      },
      {
        question: 'Are your products certified organic?',
        answer: [
          'Some product descriptions use the word organic, because that is how AL-JOOZ describes them. We do not hold certification to put behind that claim, so you will not find an organic badge anywhere on this site. Where a claim is not verified, it is not advertised as one.',
        ],
      },
    ],
  },
];

export const faqEntries: FaqEntry[] = faqGroups.flatMap((group) => group.entries);
