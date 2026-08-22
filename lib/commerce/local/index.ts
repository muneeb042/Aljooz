import type { CommerceRepository } from '../repository';
import type { Category, Product, Review, ReviewSummary, Rating, SearchResult } from '../types';
import { products } from '@/content/products';
import { categories, getCategoryById } from '@/content/categories';
import { reviews } from '@/content/reviews';
import { scoreProduct, rank } from '@/lib/search/match';

/**
 * The v1 commerce adapter, backed by the static content layer.
 *
 * Every page imports `repo` rather than the content files directly, so the
 * whole storefront can move to a hosted backend by adding a sibling adapter.
 */

const bySlug = new Map(products.map((product) => [product.slug, product]));
const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));

function categoryNameFor(product: Product): string {
  return getCategoryById(product.categoryId)?.name ?? '';
}

function reviewsFor(productId: string): Review[] {
  return reviews.filter((review) => review.productId === productId);
}

export const localRepository: CommerceRepository = {
  getCategories(): Category[] {
    return [...categories].sort((a, b) => a.order - b.order);
  },

  getCategory(slug: string): Category | undefined {
    return categoryBySlug.get(slug);
  },

  getProducts(): Product[] {
    return products;
  },

  getProduct(slug: string): Product | undefined {
    return bySlug.get(slug);
  },

  getProductsByCategory(categorySlug: string): Product[] {
    const category = categoryBySlug.get(categorySlug);
    if (!category) return [];
    return products.filter((product) => product.categoryId === category.id);
  },

  getFeatured(): Product[] {
    return products.filter((product) => product.featured);
  },

  getBestsellers(): Product[] {
    return products.filter((product) => product.bestseller);
  },

  getRelated(slug: string, limit: number): Product[] {
    const product = bySlug.get(slug);
    if (!product) return [];

    const category = getCategoryById(product.categoryId);
    const sameCategory = products.filter(
      (candidate) => candidate.categoryId === product.categoryId && candidate.slug !== slug,
    );
    // Fill from the wider group before falling back to the rest of the range,
    // so a walnut oil suggests other Kashmiri oils before it suggests face wash.
    const sameGroup = products.filter(
      (candidate) =>
        candidate.slug !== slug &&
        candidate.categoryId !== product.categoryId &&
        getCategoryById(candidate.categoryId)?.group === category?.group,
    );
    const rest = products.filter(
      (candidate) =>
        candidate.slug !== slug &&
        !sameCategory.includes(candidate) &&
        !sameGroup.includes(candidate),
    );

    return [...sameCategory, ...sameGroup, ...rest].slice(0, limit);
  },

  search(query: string): SearchResult[] {
    if (!query.trim()) return [];
    const results: SearchResult[] = [];
    for (const product of products) {
      const { score, matchedOn } = scoreProduct(
        { product, categoryName: categoryNameFor(product) },
        query,
      );
      if (score > 0) results.push({ product, score, matchedOn });
    }
    return rank(results);
  },

  getReviews(productId: string): Review[] {
    return reviewsFor(productId);
  },

  getReviewSummary(productId: string): ReviewSummary | null {
    const list = reviewsFor(productId);
    // Null, never a zeroed summary — the UI must not render "0.0 out of 5".
    if (list.length === 0) return null;

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<Rating, number>;
    let sum = 0;
    for (const review of list) {
      distribution[review.rating] += 1;
      sum += review.rating;
    }

    return {
      average: Math.round((sum / list.length) * 10) / 10,
      total: list.length,
      distribution,
    };
  },
};

export const repo = localRepository;
