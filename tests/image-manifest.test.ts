import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import manifest from '@/content/image-manifest.json';

const entries = Object.entries(manifest as Record<string, Array<{
  src: string; srcAvif: string; widths: number[];
  width: number; height: number; blurDataURL: string;
}>>);

describe('image manifest', () => {
  it('covers every photographed product', () => {
    // Every product in the catalogue has imagery now: 16 built from AL-JOOZ's
    // own source folders (18 minus Rose Water, whose folder holds duplicated
    // Saffron Face Wash photography, and minus Black Forest Honey 1 kg, a SKU
    // withdrawn on 2026-09-02 whose photography outlived the product), plus 7
    // freely-licensed stock photographs from assets/stock.
    expect(entries).toHaveLength(23);
    expect(Object.keys(manifest)).toContain('rose-water');
  });

  it('gives every image a blur placeholder and intrinsic size', () => {
    for (const [slug, images] of entries) {
      expect(images.length, slug).toBeGreaterThan(0);
      for (const img of images) {
        expect(img.blurDataURL.startsWith('data:image/')).toBe(true);
        expect(img.width).toBeGreaterThan(0);
        expect(img.height).toBeGreaterThan(0);
        expect(img.widths.length).toBeGreaterThan(0);
      }
    }
  });

  it('points at files that actually exist on disk', () => {
    for (const [, images] of entries) {
      for (const img of images) {
        expect(existsSync(path.join(process.cwd(), 'public', img.src))).toBe(true);
        expect(existsSync(path.join(process.cwd(), 'public', img.srcAvif))).toBe(true);
      }
    }
  });

  it('excludes the AI-generated Mamra Badam image', () => {
    expect(JSON.stringify(manifest)).not.toContain('ChatGPT');
    expect(manifest['kashmiri-mamra-badam' as keyof typeof manifest]).toHaveLength(3);
  });

  it('keeps every derivative small enough for mobile', () => {
    for (const [, images] of entries) {
      for (const img of images) {
        expect(img.blurDataURL.length).toBeLessThan(2000);
      }
    }
  });
});
