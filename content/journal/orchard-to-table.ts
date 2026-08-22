import type { JournalArticleSeed } from './types';

export const orchardToTable: JournalArticleSeed = {
  slug: 'from-orchard-to-table',
  title: 'From Orchard to Table',
  description:
    'What happens between a tree in Budgam and a sealed pack in your kitchen, and which of those steps we deliberately do not take.',
  category: 'Sourcing',
  publishedAt: '2026-05-06',
  imageFrom: 'apricot-oil',
  blocks: [
    {
      paragraphs: [
        'Most of what determines whether a walnut or a jar of honey is any good happens before it is packed, and none of it is visible on the label. This is the sequence, plainly.',
      ],
    },
    {
      heading: 'Harvest',
      paragraphs: [
        'Everything here is seasonal and nothing about that is negotiable. Walnuts come down in autumn. Saffron flowers for a few weeks, also in autumn. Honey follows the blossom. Apricots and almonds have their own short windows.',
        'A range this small means a year that is lumpy rather than steady: several things arrive at once, and then nothing does for months. Buying at origin means living with that instead of smoothing it out with stock from elsewhere.',
      ],
    },
    {
      heading: 'Sorting',
      paragraphs: [
        'Sorting is where quality is actually decided, and it is unglamorous. Nuts are shelled and graded. Saffron threads are separated from the rest of the flower. Anything broken, discoloured or the wrong size comes out.',
        'Done by hand it is slow, and the yield is lower than a machine line would give — but it is the only stage where a person looks at each thing.',
      ],
    },
    {
      heading: 'What we leave out',
      paragraphs: [
        'The steps that are skipped matter as much as the ones that are taken.',
      ],
      list: [
        'No bleaching. Walnut kernels stay the colour they came out of the shell',
        'No polishing. Nothing is buffed to look more uniform than it is',
        'No heating honey past what is needed to strain it — heat is what makes raw honey look consistent, and what takes the character out',
        'No grinding saffron. Powder hides everything a buyer would want to judge',
        'No colour, no bulking agent, no anti-caking filler',
      ],
    },
    {
      heading: 'Packing',
      paragraphs: [
        'Filling and sealing happen at Chadoora, in Budgam. Small batches, because the quantities are small — and because a pack that sits for a year loses what made it worth buying.',
        'Glass gets double-wrapped and tins get sealed before they go in the box, which is the difference between a jar of honey arriving and a jar of honey arriving intact.',
      ],
    },
    {
      heading: 'What this costs',
      paragraphs: [
        'It is worth being straightforward: hand-sorting, small batches and refusing the cosmetic steps all cost more per kilo than the alternative. The products are more expensive than commodity equivalents and there is no version of this where they are not.',
        'What you get for it is a pack whose contents look like the thing they are, with the variation that implies.',
      ],
    },
  ],
};
