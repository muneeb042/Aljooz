import type { ArticleBlock, JournalArticle, JournalArticleSeed } from './types';
import { walnuts } from './walnuts';
import { kahwa } from './kahwa';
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
 * Chosen by hand rather than matched on keywords: three articles do not justify
 * a relevance engine, and a wrong suggestion here reads as carelessness.
 */
const RELATED: Record<string, string[]> = {
  'why-kashmiri-walnuts-taste-different': ['kashmiri-walnut-kernels', 'walnut-oil'],
  'how-kahwa-became-part-of-kashmiri-life': ['kashmiri-shahi-kahwa', 'kashmiri-saffron'],
  'reading-saffron-quality': ['kashmiri-saffron', 'kashmiri-shahi-kahwa'],
};

const seeds: JournalArticleSeed[] = [walnuts, kahwa, saffronQuality];

/** Newest first, which is the order the guides page shows them in. */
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
