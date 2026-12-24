import type { JournalArticleSeed } from './types';

export const kahwa: JournalArticleSeed = {
  slug: 'how-kahwa-became-part-of-kashmiri-life',
  title: 'Kahwa, and how to make it',
  description: 'What is in the cup, and how to brew it from scratch.',
  category: 'Kahwa',
  publishedAt: '2026-04-08',
  imageFrom: 'kashmiri-shahi-kahwa',
  blocks: [
    {
      paragraphs: [
        'In Kashmir, kahwa appears soon after you sit down in somebody’s house. It is served at weddings and at funerals, and to the neighbour who has only come next door.',
      ],
    },
    {
      heading: 'What is in it',
      paragraphs: [
        'Green tea, whole spices such as cinnamon and cardamom, and saffron. It is usually sweetened and topped with slivered almonds or walnuts. There is no milk, and it is amber in colour.',
        'The traditional way is a samovar, a copper urn with hot coals in the middle that keep the tea ready. Most houses now use a pan.',
      ],
    },
    {
      heading: 'Making a cup',
      list: [
        'Heat water to just under the boil. Boiling water makes green tea bitter',
        'Add the tea and spices, and let them stand',
        'Soak the saffron in a little warm water and add it at the end',
        'Sweeten to taste and top with slivered nuts',
      ],
    },
  ],
};
