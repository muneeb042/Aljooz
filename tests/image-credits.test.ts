import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import path from 'node:path';

import { imageCredits, creditBySlug } from '@/content/image-credits';
import { products } from '@/content/products';
import manifest from '@/content/image-manifest.json';

const STOCK_DIR = path.join(process.cwd(), 'assets', 'stock');
const stockSlugs = readdirSync(STOCK_DIR)
  .filter((file) => /\.(jpe?g|png)$/i.test(file))
  .map((file) => file.replace(/\.[^.]+$/, ''))
  .sort();

describe('stock image credits', () => {
  it('credits every stock file, and stocks every credited product', () => {
    // The pipeline picks up whatever is in assets/stock by filename. A file
    // with no row here would publish an uncredited photograph — which for the
    // CC BY and CC BY-SA ones is a licence breach, not an oversight.
    expect(imageCredits.map((credit) => credit.slug).sort()).toEqual(stockSlugs);
  });

  it('names an author, a licence and a source for each', () => {
    for (const credit of imageCredits) {
      expect(credit.author.length, credit.slug).toBeGreaterThan(0);
      expect(credit.licence.length, credit.slug).toBeGreaterThan(0);
      expect(credit.source, credit.slug).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      // Public domain has no deed to link; everything else must have one.
      if (!/^public domain$/i.test(credit.licence)) {
        expect(credit.licenceUrl, credit.slug).toMatch(/^https:\/\/creativecommons\.org\//);
      }
    }
  });

  it('uses no licence that forbids commercial use or adaptation', () => {
    // Every image here is cropped and shown on a shop. NC and ND rule both out.
    for (const credit of imageCredits) {
      expect(credit.licence, credit.slug).not.toMatch(/\bNC\b|\bND\b/i);
    }
  });

  it('describes the photograph rather than the pack it stands in for', () => {
    for (const credit of imageCredits) {
      expect(credit.alt.toLowerCase(), credit.slug).toContain('not the al-jooz pack');
    }
  });

  it('points every credit at a real product with a real file and manifest entry', () => {
    for (const credit of imageCredits) {
      expect(products.some((product) => product.slug === credit.slug), credit.slug).toBe(true);
      expect(existsSync(path.join(STOCK_DIR, `${credit.slug}.jpg`)), credit.slug).toBe(true);
      expect(Object.keys(manifest), credit.slug).toContain(credit.slug);
    }
  });

  it('flags the image on the product itself, so no view can show it unlabelled', () => {
    for (const product of products) {
      const credited = creditBySlug.has(product.slug);
      expect(product.images.every((image) => Boolean(image.isStock) === credited), product.slug).toBe(true);
      if (credited) expect(product.images[0].alt, product.slug).toBe(creditBySlug.get(product.slug)!.alt);
    }
  });
});
