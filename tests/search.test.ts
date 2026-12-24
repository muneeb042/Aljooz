import { describe, it, expect } from 'vitest';
import { repo } from '@/lib/commerce/local';

describe('search', () => {
  it('returns both walnut products for "walnut"', () => {
    const slugs = repo.search('walnut').map((r) => r.product.slug);
    expect(slugs).toContain('kashmiri-walnut-kernels');
    expect(slugs).toContain('walnut-oil');
  });

  it('ranks a name match above a description-only match', () => {
    expect(repo.search('saffron')[0].product.slug).toBe('kashmiri-saffron');
  });

  it('matches by category name', () => {
    expect(repo.search('honey').length).toBeGreaterThanOrEqual(2);
  });

  it('matches a local-language keyword', () => {
    expect(repo.search('kesar').map((r) => r.product.slug)).toContain('kashmiri-saffron');
    expect(repo.search('akhrot').map((r) => r.product.slug)).toContain('kashmiri-walnut-kernels');
    expect(repo.search('gulab jal').map((r) => r.product.slug)).toContain('rose-water');
  });

  it('matches Hindi written in Devanagari', () => {
    expect(repo.search('केसर')[0].product.slug).toBe('kashmiri-saffron');
    expect(repo.search('अखरोट')[0].product.slug).toBe('kashmiri-walnut-kernels');
    expect(repo.search('गुलाब जल').map((r) => r.product.slug)).toContain('rose-water');
  });

  it('leads with the exact product on a multi-word query', () => {
    expect(repo.search('walnut oil')[0].product.slug).toBe('walnut-oil');
    expect(repo.search('saffron cream')[0].product.slug).toBe('kashmiri-saffron-cream');
  });

  it('requires every token to match somewhere', () => {
    // "walnut" matches, "zzzqqq" does not, so nothing survives.
    expect(repo.search('walnut zzzqqq')).toEqual([]);
  });

  it('answers a bare ingredient query with the food, not the oil made from it', () => {
    // The store is food-first by an explicit decision, and search honours it.
    // Without that, "walnut" led with Walnut Oil and "almond" with Almond Oil,
    // both on the accident of a partial subtitle match.
    expect(repo.search('walnut')[0].product.slug).toBe('kashmiri-walnut-kernels');
    expect(repo.search('almond')[0].product.slug).toBe('kashmiri-mamra-badam');
  });

  it('still lets a genuine name match win over the food-first bonus', () => {
    expect(repo.search('walnut oil')[0].product.slug).toBe('walnut-oil');
    expect(repo.search('almond oil')[0].product.slug).toBe('almond-oil');
    expect(repo.search('rose water')[0].product.slug).toBe('rose-water');
  });

  it('leads with the category own-product when the query names a category', () => {
    expect(repo.search('saffron')[0].product.slug).toBe('kashmiri-saffron');
    expect(repo.search('honey')[0].product.categoryId).toBe('honey');
  });

  it('returns nothing for a nonsense query', () => {
    expect(repo.search('zzzqqq')).toEqual([]);
  });

  it('returns nothing for an empty query', () => {
    expect(repo.search('   ')).toEqual([]);
  });

  it('ignores case, punctuation and surrounding whitespace', () => {
    expect(repo.search('  WALNUT!  ').length).toBe(repo.search('walnut').length);
  });
});
