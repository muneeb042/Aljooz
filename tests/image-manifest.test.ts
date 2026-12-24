import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import manifest from '@/content/image-manifest.json';
import { imageCredits } from '@/content/image-credits';
import { products } from '@/content/products';

const entries = Object.entries(manifest);
const images = entries.flatMap(([, list]) => list);

describe('image manifest', () => {
  it('has photographs for every product, and for nothing else', () => {
    expect(Object.keys(manifest).sort()).toEqual(products.map((p) => p.slug).sort());
    for (const [slug, list] of entries) expect(list.length, slug).toBeGreaterThan(0);
  });

  it('gives every image a small blur placeholder and an intrinsic size', () => {
    for (const image of images) {
      expect(image.blurDataURL.startsWith('data:image/')).toBe(true);
      expect(image.blurDataURL.length).toBeLessThan(2000);
      expect(image.width).toBeGreaterThan(0);
      expect(image.height).toBeGreaterThan(0);
    }
  });

  it('points at files that exist, named by their content so they can be cached for good', () => {
    for (const image of images) {
      expect(image.src).toMatch(/\/\d+-[0-9a-f]{8}\.webp$/);
      expect(existsSync(path.join(process.cwd(), 'public', image.src)), image.src).toBe(true);
    }
  });

  it('keeps the original of every edited photograph', () => {
    const stock = new Set(imageCredits.map((credit) => credit.slug));
    for (const [slug] of entries) {
      if (stock.has(slug)) continue;
      expect(existsSync(path.join(process.cwd(), 'assets', 'originals', slug)), slug).toBe(true);
    }
  });
});

describe('photograph descriptions', () => {
  it('gives every pack photograph its own words', () => {
    for (const product of products) {
      const alts = product.images.map((image) => image.alt);
      expect(new Set(alts).size, product.slug).toBe(alts.length);
      for (const alt of alts) expect(alt, product.slug).not.toMatch(/photograph \d/);
    }
  });
});
