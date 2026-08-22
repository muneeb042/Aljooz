import type { Product, SearchResult } from '@/lib/commerce/types';

/**
 * Deliberately small keyword search. 18 products do not justify a search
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

export function normalise(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenise(query: string): string[] {
  return normalise(query).split(' ').filter(Boolean);
}

export interface ScoreInput {
  product: Product;
  categoryName: string;
}

/**
 * Every token must match somewhere, so "walnut oil" does not return every
 * walnut product. Score is summed across the fields each token hits.
 */
export function scoreProduct(
  { product, categoryName }: ScoreInput,
  query: string,
): { score: number; matchedOn: string[] } {
  const tokens = tokenise(query);
  if (tokens.length === 0) return { score: 0, matchedOn: [] };

  const fields = {
    name: normalise(product.name),
    keyword: normalise(product.keywords.join(' ')),
    subtitle: normalise(product.subtitle),
    category: normalise(categoryName),
    tag: normalise(product.tags.join(' ')),
    description: normalise(
      [product.shortDescription, ...product.description, ...product.highlights].join(' '),
    ),
  };

  let score = 0;
  const matchedOn = new Set<string>();

  for (const token of tokens) {
    let tokenScore = 0;
    for (const [field, haystack] of Object.entries(fields) as [keyof typeof WEIGHTS, string][]) {
      if (!haystack.includes(token)) continue;
      // A whole-word hit is worth more than a hit inside a longer word.
      const wholeWord = new RegExp(`(^| )${token}( |$)`).test(haystack);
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

  return { score, matchedOn: [...matchedOn] };
}

export function rank(results: SearchResult[]): SearchResult[] {
  return [...results].sort(
    (a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name),
  );
}
