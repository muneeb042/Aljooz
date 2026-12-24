import type { JournalArticleSeed } from './types';

export const saffronQuality: JournalArticleSeed = {
  slug: 'reading-saffron-quality',
  title: 'How to check saffron, and how to use it',
  description: 'Four checks you can do at home with a glass of water, and how much to use.',
  category: 'Saffron',
  publishedAt: '2026-06-10',
  imageFrom: 'kashmiri-saffron',
  blocks: [
    {
      paragraphs: [
        'Saffron is expensive, so it is often faked with dyed fibres or made heavier with honey or oil. You can catch most of that at home.',
      ],
    },
    {
      heading: 'Four checks',
      list: [
        'Look: real threads are deep red, narrow at one end and flared at the other. They vary in length and they curl',
        'Water: drop a few threads in cold water. Real saffron turns it gold slowly, over ten or fifteen minutes, and the threads stay red. Dye runs fast and turns the water red or orange',
        'Smell: sweet and hay-like, and strong. Very little smell means it is old or not saffron',
        'Touch: dry threads are brittle. Soft or greasy ones have been weighted with something',
      ],
    },
    {
      heading: 'What these checks cannot tell you',
      paragraphs: ['Where it was grown. For that you have to rely on who you buy it from.'],
    },
    {
      heading: 'Using it',
      paragraphs: [
        'Two or three threads are enough for a cup. Soak them in warm milk or water first, then add both the threads and the liquid. Keep the jar closed and away from light.',
      ],
    },
  ],
};
