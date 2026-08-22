import { describe, it, expect } from 'vitest';
import { variantsByProduct, IS_DEMO_PRICING, sizesFromPackaging } from '@/content/pricing';
import { categories, kitchenCategories, moreCategories } from '@/content/categories';
import { reviews } from '@/content/reviews';

describe('pricing data', () => {
  it('covers all 18 products', () => {
    expect(Object.keys(variantsByProduct)).toHaveLength(18);
  });

  it('gives every variant a positive price and a unique sku', () => {
    const skus = new Set<string>();
    for (const [slug, variants] of Object.entries(variantsByProduct)) {
      expect(variants.length, slug).toBeGreaterThan(0);
      for (const variant of variants) {
        expect(variant.price, variant.sku).toBeGreaterThan(0);
        expect(Number.isInteger(variant.price)).toBe(true);
        expect(variant.isDemoPricing).toBe(IS_DEMO_PRICING);
        expect(skus.has(variant.sku), `duplicate sku ${variant.sku}`).toBe(false);
        skus.add(variant.sku);
      }
    }
  });

  it('never sets a compare-at price at or below the selling price', () => {
    for (const variants of Object.values(variantsByProduct)) {
      for (const variant of variants) {
        if (variant.compareAtPrice !== undefined) {
          expect(variant.compareAtPrice).toBeGreaterThan(variant.price);
        }
      }
    }
  });

  it('orders multi-size variants from smallest to largest price', () => {
    for (const [slug, variants] of Object.entries(variantsByProduct)) {
      const prices = variants.map((v) => v.price);
      expect(prices, slug).toEqual([...prices].sort((a, b) => a - b));
    }
  });

  it('keeps the sizes printed on the real packaging', () => {
    expect(variantsByProduct['black-forest-honey-1kg'][0].size).toEqual({ value: 1, unit: 'kg' });
    expect(variantsByProduct['black-forest-honey-500g'][0].size).toEqual({ value: 500, unit: 'g' });
    expect(variantsByProduct['saffron-face-wash'][0].size).toEqual({ value: 200, unit: 'ml' });
    expect(Object.keys(sizesFromPackaging).sort()).toEqual([
      'black-forest-honey-1kg',
      'black-forest-honey-500g',
      'saffron-face-wash',
    ]);
  });
});

describe('categories', () => {
  it('has six kitchen categories leading and four secondary', () => {
    expect(kitchenCategories).toHaveLength(6);
    expect(moreCategories).toHaveLength(4);
  });

  it('uses unique slugs in display order', () => {
    expect(new Set(categories.map((c) => c.slug)).size).toBe(categories.length);
    expect(categories.map((c) => c.order)).toEqual([...categories.map((c) => c.order)].sort((a, b) => a - b));
  });
});

describe('reviews', () => {
  it('ships empty so no fabricated rating can render', () => {
    expect(reviews).toEqual([]);
  });
});
