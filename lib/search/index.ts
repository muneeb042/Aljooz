import type { Category, Product } from '@/lib/commerce/types';
import { documentFor, rankBy, scoreDocument, type SearchDocument } from './match';

/**
 * The static search index.
 *
 * Built from the catalogue at build time and served as a plain JSON file, so
 * the instant-search dialog can rank locally without the catalogue — or a
 * search library — ever entering the client bundle. Two dozen products make a
 * file small enough to fetch once on the first keystroke.
 *
 * It carries the same fields the server scores on, so the dialog and the
 * `/search` page return the same products in the same order.
 */
export interface SearchIndexEntry extends SearchDocument {
  slug: string;
  categorySlug: string;
  image: { src: string; alt: string };
  /** The price the product is advertised from — its cheapest pack. */
  price: number;
  sizeLabel: string;
}

export function buildSearchIndex(
  products: Product[],
  categories: Category[],
): SearchIndexEntry[] {
  const categoryById = new Map(categories.map((category) => [category.id, category]));

  return products.map((product) => {
    const category = categoryById.get(product.categoryId);
    const cheapest = product.variants.reduce((lowest, variant) =>
      variant.price < lowest.price ? variant : lowest,
    );

    return {
      ...documentFor(product, category),
      slug: product.slug,
      categorySlug: category?.slug ?? '',
      image: { src: product.images[0].src, alt: product.images[0].alt },
      price: cheapest.price,
      sizeLabel: cheapest.label,
    };
  });
}

export interface IndexSearchResult {
  entry: SearchIndexEntry;
  score: number;
  matchedOn: string[];
}

/** Ranks the index in the browser, using the server's scoring rules. */
export function searchIndex(
  entries: SearchIndexEntry[],
  query: string,
  limit = 8,
): IndexSearchResult[] {
  if (!query.trim()) return [];

  const results: IndexSearchResult[] = [];
  for (const entry of entries) {
    const { score, matchedOn } = scoreDocument(entry, query);
    if (score > 0) results.push({ entry, score, matchedOn });
  }

  return rankBy(results, (result) => result.entry.name).slice(0, limit);
}
