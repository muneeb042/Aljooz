import { describe, it, expect } from 'vitest';

import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { repo } from '@/lib/commerce/local';
import { articles } from '@/content/journal';
import { absoluteUrl, IS_INDEXABLE } from '@/lib/seo/site';

const entries = sitemap();
const urls = entries.map((entry) => entry.url);

describe('sitemap', () => {
  it('lists every product page', () => {
    for (const product of repo.getProducts()) {
      expect(urls).toContain(absoluteUrl(`/product/${product.slug}`));
    }
  });

  it('lists every category page', () => {
    for (const category of repo.getCategories()) {
      expect(urls).toContain(absoluteUrl(`/shop/${category.slug}`));
    }
  });

  it('lists every journal article', () => {
    for (const article of articles) {
      expect(urls).toContain(absoluteUrl(`/journal/${article.slug}`));
    }
  });

  it('leaves out the pages nobody should land on', () => {
    // Per-visitor or thin. `app/robots.ts` disallows the same set; a sitemap
    // that lists a disallowed URL is reported as an error in Search Console.
    for (const path of ['/cart', '/checkout', '/checkout/confirmation', '/search']) {
      expect(urls).not.toContain(absoluteUrl(path));
    }
  });

  it('names each page exactly once', () => {
    expect(new Set(urls).size).toBe(urls.length);
  });

  it('gives every entry an absolute URL, and no product an invented date', () => {
    for (const entry of entries) {
      expect(entry.url).toMatch(/^https?:\/\//);
      if (entry.url.includes('/product/')) {
        expect(entry.lastModified).toBeUndefined();
        continue;
      }
      expect(new Date(entry.lastModified as Date).toString()).not.toBe('Invalid Date');
    }
  });

  it('ranks the homepage above everything else', () => {
    const home = entries.find((entry) => entry.url === absoluteUrl('/'));
    expect(home?.priority).toBe(1);
    for (const entry of entries) {
      expect(entry.priority ?? 0).toBeLessThanOrEqual(1);
    }
  });
});

describe('robots', () => {
  it('turns every crawler away until the store can take money', () => {
    // A visitor is told the store is not open yet by the announcement bar and
    // again at checkout; a crawler is told nothing, so this is what stops a
    // search result leading to an order nobody can pay for.
    expect(IS_INDEXABLE).toBe(false);

    const rules = robots().rules;
    expect(Array.isArray(rules)).toBe(true);
    expect(rules).toEqual([{ userAgent: '*', disallow: '/' }]);
    expect(robots().sitemap).toBeUndefined();
  });
});
