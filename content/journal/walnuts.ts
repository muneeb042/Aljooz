import type { JournalArticleSeed } from './types';

export const walnuts: JournalArticleSeed = {
  slug: 'why-kashmiri-walnuts-taste-different',
  title: 'Why Kashmiri walnuts taste different',
  description: 'What to look for in a good walnut, and how to keep it fresh.',
  category: 'Walnuts',
  publishedAt: '2026-03-04',
  imageFrom: 'kashmiri-walnut-kernels',
  blocks: [
    {
      paragraphs: [
        'Walnut trees in Kashmir grow through a short season and a long winter. The kernel fills slowly, and what fills it is oil, which is where the flavour is.',
      ],
    },
    {
      heading: 'Colour is not a grade',
      paragraphs: [
        'A walnut comes out of the shell anywhere from pale cream to light amber, darker at the folds. Bright white kernels have been bleached. That evens out the colour, and it takes some of the flavour with it.',
      ],
    },
    {
      heading: 'What to look for',
      list: [
        'Colour that varies across the pack',
        'Pieces that snap cleanly and do not crumble',
        'A nutty, slightly sweet smell. A sharp, paint-like smell means the oil has turned',
      ],
    },
    {
      heading: 'Keeping them',
      paragraphs: [
        'Warmth and light turn walnut oil rancid. Keep them airtight, cool and out of the sun, or in the fridge if your kitchen is warm.',
      ],
    },
  ],
};
