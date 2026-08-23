import { describe, it, expect } from 'vitest';

import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { repo } from '@/lib/commerce/local';
import { articles } from '@/content/journal';
import { absoluteUrl, IS_DEMO_STORE } from '@/lib/seo/site';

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

  it('gives every entry an absolute URL and a real date', () => {
    for (const entry of entries) {
      expect(entry.url).toMatch(/^https?:\/\//);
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
  it('turns every crawler away while the store is a demo', () => {
    // The prices are placeholders and the contact details are unconfirmed.
    // A visitor is told so by the announcement bar; a crawler is not, so this
    // is what stops an invented price reaching a search result.
    expect(IS_DEMO_STORE).toBe(true);

    const rules = robots().rules;
    expect(Array.isArray(rules)).toBe(true);
    expect(rules).toEqual([{ userAgent: '*', disallow: '/' }]);
    expect(robots().sitemap).toBeUndefined();
  });
});
