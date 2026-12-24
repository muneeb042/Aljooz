/**
 * The guides, served under /journal.
 *
 * Written from what is generally known about Kashmiri produce and from what
 * the packaging itself states. There are no statistics, no named growers, no
 * cited studies and no quoted experts, because none were supplied — an
 * invented figure would be a worse failure here than a plainer article.
 *
 * Articles have no photography of their own. Each borrows a frame from the
 * product shoot by slug, so alt text stays accurate to what is in the picture.
 */

export interface ArticleBlock {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
}

export interface JournalArticleSeed {
  slug: string;
  title: string;
  /** One line, used on the card and as the meta description. */
  description: string;
  category: string;
  /** ISO date. */
  publishedAt: string;
  /** Product slug whose photography this article borrows. */
  imageFrom: string;
  imageIndex?: number;
  blocks: ArticleBlock[];
}

export interface JournalArticle extends JournalArticleSeed {
  /** Whole minutes, never zero. */
  readingMinutes: number;
  /** Product slugs worth showing at the foot of the article. */
  related: string[];
}
