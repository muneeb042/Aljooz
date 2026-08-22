import { describe, it, expect } from 'vitest';
import { products } from '@/content/products';
import { categories } from '@/content/categories';

/** Claims the business has not verified must never appear in our own summaries. */
const UNVERIFIED_CLAIMS = ['gi tag', 'certified organic', 'award-winning', 'fda', 'clinically proven'];

describe('product catalogue', () => {
  it('has exactly 18 products with unique slugs and ids', () => {
    expect(products).toHaveLength(18);
    expect(new Set(products.map((p) => p.slug)).size).toBe(18);
    expect(new Set(products.map((p) => p.id)).size).toBe(18);
  });

  it('assigns every product to a real category', () => {
    const ids = new Set(categories.map((c) => c.id));
    for (const product of products) {
      expect(ids.has(product.categoryId), `${product.slug} -> ${product.categoryId}`).toBe(true);
    }
  });

  it('fills every category with at least one product', () => {
    for (const category of categories) {
      expect(
        products.some((p) => p.categoryId === category.id),
        `${category.slug} is empty`,
      ).toBe(true);
    }
  });

  it('gives every product images, variants and descriptive alt text', () => {
    for (const product of products) {
      expect(product.images.length, product.slug).toBeGreaterThan(0);
      expect(product.variants.length, product.slug).toBeGreaterThan(0);
      for (const image of product.images) {
        expect(image.alt.length, `${product.slug} alt too short`).toBeGreaterThan(10);
        expect(image.blurDataURL).toMatch(/^data:image\//);
      }
    }
  });

  it('gives every product body copy, highlights and usage guidance', () => {
    for (const product of products) {
      expect(product.description.length, product.slug).toBeGreaterThan(0);
      expect(product.highlights.length, product.slug).toBeGreaterThan(2);
      expect(product.howToUse.length, product.slug).toBeGreaterThan(0);
      expect(product.storage.length, product.slug).toBeGreaterThan(20);
      expect(product.origin.length, product.slug).toBeGreaterThan(10);
    }
  });

  it('marks only Rose Water as placeholder imagery', () => {
    const placeholders = products.filter((p) => p.images[0].isPlaceholder);
    expect(placeholders.map((p) => p.slug)).toEqual(['rose-water']);
  });

  it('flags only the two honey SKUs as needing copy approval', () => {
    expect(
      products
        .filter((p) => p.copyNeedsApproval)
        .map((p) => p.slug)
        .sort(),
    ).toEqual(['black-forest-honey-1kg', 'black-forest-honey-500g']);
  });

  it('never states an unverified certification in our own summaries', () => {
    for (const product of products) {
      const ours = `${product.shortDescription} ${product.subtitle} ${product.origin}`.toLowerCase();
      for (const claim of UNVERIFIED_CLAIMS) {
        expect(ours, `${product.slug} claims "${claim}"`).not.toContain(claim);
      }
    }
  });

  it('finds both walnut products by keyword', () => {
    expect(
      products
        .filter((p) => p.keywords.includes('walnut'))
        .map((p) => p.slug)
        .sort(),
    ).toEqual(['kashmiri-walnut-kernels', 'walnut-oil']);
  });

  it('has enough bestsellers to fill the homepage grid', () => {
    expect(products.filter((p) => p.bestseller).length).toBeGreaterThanOrEqual(8);
  });

  it('orders createdAt deterministically for newest-first sorting', () => {
    const dates = products.map((p) => Date.parse(p.createdAt));
    expect(dates.every((d) => Number.isFinite(d))).toBe(true);
    expect(new Set(dates).size).toBe(products.length);
  });
});
