import type { Category, CategoryGroup, Product, SearchResult } from '@/lib/commerce/types';

/**
 * Deliberately small keyword search. A range this small does not justify a search
 * library, and shipping one would cost more bytes than the catalogue itself.
 *
 * Scoring is weighted by where the match lands, so a product named "Kashmiri
 * Saffron" outranks one that merely mentions saffron in its description.
 */
const WEIGHTS = {
  name: 10,
  keyword: 6,
  subtitle: 5,
  category: 4,
  tag: 3,
  description: 1,
} as const;

/**
 * When the whole query names a category, that category's own products are what
 * the customer meant. Without this, "saffron" ranks Saffron Face Wash above
 * Kashmiri Saffron, because the longer name happens to hit more fields.
 */
const CATEGORY_QUERY_BONUS = 12;

/**
 * The store is food-first by an explicit decision: the food
 * categories lead, and oils, wellness, beauty and fragrance sit behind them.
 * Search has to honour that, or a bare ingredient query answers with the wrong
 * shelf — "almond" returned Almond Oil above the Mamra almonds, and "walnut"
 * returned Walnut Oil above the walnut kernels, both on the accident of a
 * partial subtitle match. Large enough to settle that, small enough that a
 * genuine name match still wins.
 */
const KITCHEN_FIRST_BONUS = 6;

export function normalise(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    // Any script's letters, with the vowel signs that belong to them, so a
    // search in Devanagari or Urdu is not reduced to an empty string.
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenise(query: string): string[] {
  return normalise(query).split(' ').filter(Boolean);
}

export interface ScoreInput {
  product: Product;
  category: Category | undefined;
}

/**
 * The searchable shape of a product — the only thing scoring needs.
 *
 * Naming it lets the browser rank a small static index with exactly the same
 * code the server ranks the full catalogue with, so the instant dialog and the
 * `/search` page can never disagree about what comes first.
 */
export interface SearchDocument {
  name: string;
  subtitle: string;
  categoryName: string;
  /** Drives the food-first bonus; empty only if a product has no category. */
  categoryGroup: CategoryGroup | '';
  keywords: string[];
  tags: string[];
  /** Prose: short description, body copy and highlights, already joined. */
  text: string;
}

export function documentFor(product: Product, category: Category | undefined): SearchDocument {
  return {
    name: product.name,
    subtitle: product.subtitle,
    categoryName: category?.name ?? '',
    categoryGroup: category?.group ?? '',
    keywords: product.keywords,
    tags: product.tags,
    text: [product.shortDescription, ...product.description, ...product.highlights].join(' '),
  };
}

/**
 * Every token must match somewhere, so "walnut oil" does not return every
 * walnut product. Score is summed across the fields each token hits.
 */
export function scoreProduct(
  { product, category }: ScoreInput,
  query: string,
): { score: number; matchedOn: string[] } {
  return scoreDocument(documentFor(product, category), query);
}

export function scoreDocument(
  document: SearchDocument,
  query: string,
): { score: number; matchedOn: string[] } {
  const tokens = tokenise(query);
  if (tokens.length === 0) return { score: 0, matchedOn: [] };

  const fields = {
    name: normalise(document.name),
    keyword: normalise(document.keywords.join(' ')),
    subtitle: normalise(document.subtitle),
    category: normalise(document.categoryName),
    tag: normalise(document.tags.join(' ')),
    description: normalise(document.text),
  };

  let score = 0;
  const matchedOn = new Set<string>();

  for (const token of tokens) {
    let tokenScore = 0;
    for (const [field, haystack] of Object.entries(fields) as [keyof typeof WEIGHTS, string][]) {
      if (!haystack.includes(token)) continue;
      // A whole-word hit is worth more than a hit inside a longer word, and
      // "almonds" is a whole-word hit for "almond".
      const wholeWord = new RegExp(`(^| )${token}s?( |$)`).test(haystack);
      tokenScore += WEIGHTS[field] * (wholeWord ? 1 : 0.5);
      matchedOn.add(field);
    }
    // One unmatched token disqualifies the product entirely.
    if (tokenScore === 0) return { score: 0, matchedOn: [] };
    score += tokenScore;
  }

  if (normalise(query) === fields.category) {
    score += CATEGORY_QUERY_BONUS;
    matchedOn.add('category');
  }

  if (document.categoryGroup === 'kitchen') score += KITCHEN_FIRST_BONUS;

  return { score, matchedOn: [...matchedOn] };
}

/**
 * Highest score first, ties broken by name so the order is stable between
 * renders. Generic over the result shape, because the browser ranks index
 * entries and the server ranks products — by the same rule.
 */
export function rankBy<T extends { score: number }>(items: T[], nameOf: (item: T) => string): T[] {
  return [...items].sort((a, b) => b.score - a.score || nameOf(a).localeCompare(nameOf(b)));
}

export function rank(results: SearchResult[]): SearchResult[] {
  return rankBy(results, (result) => result.product.name);
}
