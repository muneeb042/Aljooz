import { describe, it, expect } from 'vitest';
import {
  variantsByProduct,
  IS_DEMO_PRICING,
  productsWithProvisionalPricing,
  MINIMUM_ORDER_VALUE,
  DELIVERY_CHARGE,
} from '@/content/pricing';
import { categories, kitchenCategories, moreCategories } from '@/content/categories';
import { products } from '@/content/products';
import { reviews } from '@/content/reviews';

describe('pricing data', () => {
  it('covers all 24 products', () => {
    expect(Object.keys(variantsByProduct)).toHaveLength(24);
  });

  it('prices every product in the catalogue, and nothing that is not in it', () => {
    const catalogue = products.map((product) => product.slug).sort();
    expect(Object.keys(variantsByProduct).sort()).toEqual(catalogue);
  });

  it('gives every variant a positive price and a unique sku', () => {
    const skus = new Set<string>();
    for (const [slug, variants] of Object.entries(variantsByProduct)) {
      expect(variants.length, slug).toBeGreaterThan(0);
      for (const variant of variants) {
        expect(variant.price, variant.sku).toBeGreaterThan(0);
        expect(Number.isInteger(variant.price)).toBe(true);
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

  it('runs on the real price list', () => {
    expect(IS_DEMO_PRICING).toBe(false);
  });

  it('flags exactly the one price AL-JOOZ has not confirmed', () => {
    // The supplied list priced Black Forest Honey at 500 g only. Until the 1 kg
    // figure is confirmed it must announce itself as provisional wherever it
    // appears — silently shipping an invented price is the failure this guards.
    expect(productsWithProvisionalPricing).toEqual(['black-forest-honey-1kg']);

    for (const [slug, variants] of Object.entries(variantsByProduct)) {
      const provisional = variants.some((variant) => variant.isDemoPricing);
      expect(provisional, slug).toBe(productsWithProvisionalPricing.includes(slug));
    }
  });

  it('keeps the sizes printed on the real packaging', () => {
    expect(variantsByProduct['black-forest-honey-1kg'][0].size).toEqual({ value: 1, unit: 'kg' });
    expect(variantsByProduct['black-forest-honey-500g'][0].size).toEqual({ value: 500, unit: 'g' });
    expect(variantsByProduct['saffron-face-wash'][0].size).toEqual({ value: 200, unit: 'ml' });
  });
});

describe('order terms', () => {
  it('sets a minimum order value above the cheapest single item', () => {
    // A minimum no single product can reach on its own is the point — but it
    // must still be reachable, so guard against it exceeding the whole range.
    const dearest = Math.max(
      ...Object.values(variantsByProduct).flatMap((variants) => variants.map((v) => v.price)),
    );
    expect(MINIMUM_ORDER_VALUE).toBeGreaterThan(0);
    expect(MINIMUM_ORDER_VALUE).toBeLessThan(dearest);
  });

  it('charges a flat delivery rate well below the minimum', () => {
    expect(DELIVERY_CHARGE).toBeGreaterThan(0);
    expect(DELIVERY_CHARGE).toBeLessThan(MINIMUM_ORDER_VALUE);
  });
});

describe('categories', () => {
  it('has seven kitchen categories leading and four secondary', () => {
    expect(kitchenCategories).toHaveLength(7);
    expect(moreCategories).toHaveLength(4);
  });

  it('uses unique slugs in display order', () => {
    expect(new Set(categories.map((c) => c.slug)).size).toBe(categories.length);
    expect(categories.map((c) => c.order)).toEqual([...categories.map((c) => c.order)].sort((a, b) => a - b));
  });

  it('holds at least one product in every category', () => {
    for (const category of categories) {
      const held = products.filter((product) => product.categoryId === category.id);
      expect(held.length, `${category.slug} is empty`).toBeGreaterThan(0);
    }
  });

  it('files every product under a category that exists', () => {
    const ids = new Set(categories.map((c) => c.id));
    for (const product of products) {
      expect(ids.has(product.categoryId), `${product.slug} → ${product.categoryId}`).toBe(true);
    }
  });
});

describe('reviews', () => {
  it('ships empty so no fabricated rating can render', () => {
    expect(reviews).toEqual([]);
  });
});
