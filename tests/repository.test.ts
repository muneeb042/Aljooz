import { describe, it, expect } from 'vitest';
import { repo } from '@/lib/commerce/local';
import { getCategoryById } from '@/content/categories';
import { products } from '@/content/products';

describe('repository', () => {
  it('finds a product by slug', () => {
    expect(repo.getProduct('kashmiri-saffron')?.name).toContain('Saffron');
  });

  it('returns undefined for an unknown slug', () => {
    expect(repo.getProduct('nope')).toBeUndefined();
  });

  it('lists products in a category', () => {
    const inCategory = (id: string) => products.filter((p) => p.categoryId === id).length;
    expect(repo.getProductsByCategory('dry-fruits')).toHaveLength(inCategory('dry-fruits'));
    expect(repo.getProductsByCategory('honey')).toHaveLength(inCategory('honey'));
  });

  it('returns an empty list for an unknown category', () => {
    expect(repo.getProductsByCategory('nope')).toEqual([]);
  });

  it('returns categories in display order', () => {
    const orders = repo.getCategories().map((c) => c.order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });

  it('returns related products, excluding the product itself', () => {
    const related = repo.getRelated('kashmiri-walnut-kernels', 4);
    expect(related).toHaveLength(4);
    expect(related.map((p) => p.slug)).not.toContain('kashmiri-walnut-kernels');
  });

  it('prefers the same category, then the same group, for related products', () => {
    const related = repo.getRelated('walnut-oil', 4);
    expect(related[0].categoryId).toBe('natural-oils');
    const groups = related.map((p) => getCategoryById(p.categoryId)?.group);
    expect(groups.slice(0, 3)).toEqual(['more', 'more', 'more']);
  });

  it('returns an empty related list for an unknown slug', () => {
    expect(repo.getRelated('nope', 4)).toEqual([]);
  });

  it('surfaces featured and bestseller selections', () => {
    expect(repo.getFeatured().length).toBeGreaterThan(0);
    expect(repo.getBestsellers().length).toBeGreaterThanOrEqual(8);
  });

  it('returns a null review summary while there are no reviews', () => {
    expect(repo.getReviews('kashmiri-saffron')).toEqual([]);
    expect(repo.getReviewSummary('kashmiri-saffron')).toBeNull();
  });
});
