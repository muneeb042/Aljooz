import { describe, it, expect } from 'vitest';
import { products } from '@/content/products';
import { categories } from '@/content/categories';

/** Claims the business has not verified must never appear in our own summaries. */
const UNVERIFIED_CLAIMS = ['gi tag', 'certified organic', 'award-winning', 'fda', 'clinically proven'];

describe('product catalogue', () => {
  it('has exactly 23 products with unique slugs and ids', () => {
    expect(products).toHaveLength(23);
    expect(new Set(products.map((p) => p.slug)).size).toBe(23);
    expect(new Set(products.map((p) => p.id)).size).toBe(23);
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

  it('marks exactly the products awaiting photography as stock imagery', () => {
    // Rose Water's source folder holds another product's photographs; the rest
    // arrived with the 2026-08-27 price list, before any photography existed.
    // The seven products AL-JOOZ has not photographed now show a credited
    // stock photograph of the ingredient instead, so nothing is left on the
    // typographic card. The placeholder path stays for the next such gap.
    expect(products.filter((p) => p.images[0].isPlaceholder)).toEqual([]);
    expect(products.filter((p) => p.images[0].isStock).map((p) => p.slug).sort()).toEqual([
      'acacia-honey',
      'kashmiri-chilli-powder',
      'kashmiri-rajma',
      'kashmiri-shahi-kahwa-sugar-free',
      'kashmiri-whole-chilli',
      'rose-water',
      'saffron-honey',
    ]);
  });

  it('carries no unapproved copy', () => {
    // Seven descriptions were drafted rather than transcribed; AL-JOOZ read and
    // approved all seven on 2026-09-02. The flag stays wired up for the next
    // time copy is drafted ahead of approval, so this list must stay empty.
    expect(products.filter((p) => p.copyNeedsApproval).map((p) => p.slug)).toEqual([]);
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
