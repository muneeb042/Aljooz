import type { ArticleBlock, JournalArticle, JournalArticleSeed } from './types';
import { walnuts } from './walnuts';
import { saffronGuide } from './saffron-guide';
import { kahwa } from './kahwa';
import { orchardToTable } from './orchard-to-table';
import { saffronQuality } from './saffron-quality';

export type { ArticleBlock, JournalArticle, JournalArticleSeed } from './types';

/** Unhurried prose read at roughly this pace. */
const WORDS_PER_MINUTE = 200;

function wordCount(blocks: ArticleBlock[]): number {
  const text = blocks
    .flatMap((block) => [block.heading ?? '', ...(block.paragraphs ?? []), ...(block.list ?? [])])
    .join(' ');
  return text.split(/\s+/).filter(Boolean).length;
}

/** Always at least a minute — "0 min read" is not a useful thing to tell anyone. */
export function readingMinutes(blocks: ArticleBlock[]): number {
  return Math.max(1, Math.round(wordCount(blocks) / WORDS_PER_MINUTE));
}

/**
 * Products worth putting at the foot of an article.
 *
 * Chosen by hand rather than matched on keywords: five articles do not justify
 * a relevance engine, and a wrong suggestion here reads as carelessness.
 */
const RELATED: Record<string, string[]> = {
  'why-kashmiri-walnuts-taste-different': ['kashmiri-walnut-kernels', 'walnut-oil'],
  'a-beginners-guide-to-kashmiri-saffron': ['kashmiri-saffron', 'kashmiri-shahi-kahwa'],
  'how-kahwa-became-part-of-kashmiri-life': ['kashmiri-shahi-kahwa', 'kashmiri-saffron'],
  'from-orchard-to-table': ['kashmiri-walnut-kernels', 'black-forest-honey-500g', 'apricot-oil'],
  'reading-saffron-quality': ['kashmiri-saffron', 'kashmiri-saffron-cream'],
};

const seeds: JournalArticleSeed[] = [
  walnuts,
  saffronGuide,
  kahwa,
  orchardToTable,
  saffronQuality,
];

/** Newest first, which is the order the journal index shows them in. */
export const articles: JournalArticle[] = seeds
  .map((seed) => ({
    ...seed,
    readingMinutes: readingMinutes(seed.blocks),
    related: RELATED[seed.slug] ?? [],
  }))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

const bySlug = new Map(articles.map((article) => [article.slug, article]));

export function getArticle(slug: string): JournalArticle | undefined {
  return bySlug.get(slug);
}

/** Other articles to offer at the end of one, newest first. */
export function getOtherArticles(slug: string, limit = 3): JournalArticle[] {
  return articles.filter((article) => article.slug !== slug).slice(0, limit);
}
