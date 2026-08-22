import type {
  Category,
  Product,
  Review,
  ReviewSummary,
  SearchResult,
} from './types';

/**
 * Everything the storefront needs from a commerce backend.
 *
 * The local adapter (lib/commerce/local) implements this over static content.
 * Swapping to a hosted backend means writing a sibling adapter — no page or
 * component in the app imports product data directly.
 */
export interface CommerceRepository {
  getCategories(): Category[];
  getCategory(slug: string): Category | undefined;
  getProducts(): Product[];
  getProduct(slug: string): Product | undefined;
  getProductsByCategory(categorySlug: string): Product[];
  getFeatured(): Product[];
  getBestsellers(): Product[];
  getRelated(slug: string, limit: number): Product[];
  search(query: string): SearchResult[];
  getReviews(productId: string): Review[];
  /** Null while a product has no reviews — never a zeroed summary. */
  getReviewSummary(productId: string): ReviewSummary | null;
}
