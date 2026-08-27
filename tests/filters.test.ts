import { describe, it, expect } from 'vitest';
import {
  applyFilters,
  parseFilters,
  serializeFilters,
  toSearchParams,
  defaultFilterState,
  cheapestPrice,
  isInStock,
  activeFilterCount,
  activeChips,
  removeChip,
  buildFacets,
  SORT_ORDERS,
  type FilterState,
} from '@/lib/commerce/local/filters';
import { products } from '@/content/products';
import { categories } from '@/content/categories';
import type { Product } from '@/lib/commerce/types';

const state = (overrides: Partial<FilterState> = {}): FilterState => ({
  ...defaultFilterState(),
  ...overrides,
});

const slugs = (list: Product[]) => list.map((p) => p.slug);

/** A copy of a product with every variant sold out. */
function soldOut(product: Product): Product {
  return { ...product, variants: product.variants.map((v) => ({ ...v, inventory: 0 })) };
}

describe('price and stock helpers', () => {
  it('reads the cheapest variant price, not the first', () => {
    const walnut = products.find((p) => p.slug === 'kashmiri-walnut-kernels')!;
    const expected = Math.min(...walnut.variants.map((v) => v.price));
    expect(cheapestPrice(walnut)).toBe(expected);
  });

  it('counts a product in stock while any variant has inventory', () => {
    const walnut = products.find((p) => p.slug === 'kashmiri-walnut-kernels')!;
    expect(isInStock(walnut)).toBe(true);
    expect(isInStock(soldOut(walnut))).toBe(false);
  });
});

/** Counts read from the catalogue, so a range change is not a test failure. */
const inCategory = (id: string) => products.filter((p) => p.categoryId === id).length;

describe('applyFilters — categories', () => {
  it('keeps only products in the selected category', () => {
    const result = applyFilters(products, state({ categories: ['honey'] }));
    expect(result).toHaveLength(inCategory('honey'));
    expect(result.every((p) => p.categoryId === 'honey')).toBe(true);
  });

  it('unions multiple selected categories', () => {
    const result = applyFilters(products, state({ categories: ['honey', 'dry-fruits'] }));
    expect(result).toHaveLength(inCategory('honey') + inCategory('dry-fruits'));
  });

  it('returns everything when no category is selected', () => {
    expect(applyFilters(products, state())).toHaveLength(products.length);
  });
});

describe('applyFilters — price range', () => {
  it('filters on the cheapest variant, so a product qualifies on its smallest pack', () => {
    const saffron = products.find((p) => p.slug === 'kashmiri-saffron')!;
    const floor = cheapestPrice(saffron);
    const result = applyFilters(products, state({ minPrice: floor, maxPrice: floor }));
    expect(slugs(result)).toContain('kashmiri-saffron');
    expect(result.every((p) => cheapestPrice(p) === floor)).toBe(true);
  });

  it('applies an open-ended minimum', () => {
    const sorted = [...products].sort((a, b) => cheapestPrice(a) - cheapestPrice(b));
    const cutoff = cheapestPrice(sorted[sorted.length - 1]);
    const result = applyFilters(products, state({ minPrice: cutoff }));
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => cheapestPrice(p) >= cutoff)).toBe(true);
  });

  it('applies an open-ended maximum', () => {
    const cheapest = Math.min(...products.map(cheapestPrice));
    const result = applyFilters(products, state({ maxPrice: cheapest }));
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => cheapestPrice(p) <= cheapest)).toBe(true);
  });
});

describe('applyFilters — stock and size', () => {
  it('drops products whose every variant is sold out when in-stock only is set', () => {
    const walnut = products.find((p) => p.slug === 'kashmiri-walnut-kernels')!;
    const scope = [soldOut(walnut), ...products.filter((p) => p.slug !== walnut.slug)];
    const result = applyFilters(scope, state({ inStockOnly: true }));
    expect(slugs(result)).not.toContain('kashmiri-walnut-kernels');
    expect(result).toHaveLength(products.length - 1);
  });

  it('keeps a product when any one of its variants carries the selected size', () => {
    const result = applyFilters(products, state({ sizes: ['1 kg'] }));
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.variants.some((v) => v.label === '1 kg'))).toBe(true);
  });

  it('unions multiple selected sizes', () => {
    const one = applyFilters(products, state({ sizes: ['1 kg'] })).length;
    const both = applyFilters(products, state({ sizes: ['1 kg', '12 ml'] })).length;
    expect(both).toBeGreaterThan(one);
  });
});

describe('applyFilters — sorting', () => {
  it('sorts by ascending cheapest price', () => {
    const result = applyFilters(products, state({ sort: 'price-asc' })).map(cheapestPrice);
    expect(result).toEqual([...result].sort((a, b) => a - b));
  });

  it('sorts by descending cheapest price', () => {
    const result = applyFilters(products, state({ sort: 'price-desc' })).map(cheapestPrice);
    expect(result).toEqual([...result].sort((a, b) => b - a));
  });

  it('sorts newest first by creation date', () => {
    const result = applyFilters(products, state({ sort: 'newest' })).map((p) => p.createdAt);
    expect(result).toEqual([...result].sort((a, b) => b.localeCompare(a)));
  });

  it('puts featured products first under the default sort', () => {
    const result = applyFilters(products, state());
    const featuredCount = products.filter((p) => p.featured).length;
    expect(result.slice(0, featuredCount).every((p) => p.featured)).toBe(true);
  });

  it('does not mutate the input array', () => {
    const before = slugs(products);
    applyFilters(products, state({ sort: 'price-desc' }));
    expect(slugs(products)).toEqual(before);
  });

  it('offers a label for every sort order', () => {
    expect(SORT_ORDERS.map((option) => option.value)).toEqual([
      'featured',
      'price-asc',
      'price-desc',
      'newest',
    ]);
    expect(SORT_ORDERS.every((option) => option.label.length > 0)).toBe(true);
  });
});

describe('applyFilters — impossible combinations', () => {
  it('returns an empty list rather than throwing', () => {
    const result = applyFilters(products, state({ categories: ['honey'], sizes: ['12 ml'] }));
    expect(result).toEqual([]);
  });

  it('returns an empty list for an unknown category', () => {
    expect(applyFilters(products, state({ categories: ['not-a-category'] }))).toEqual([]);
  });
});

describe('URL round-tripping', () => {
  it('serializes a clean state to an empty query string', () => {
    expect(serializeFilters(defaultFilterState()).toString()).toBe('');
  });

  it('round-trips a fully populated state', () => {
    const original = state({
      categories: ['honey', 'saffron'],
      sizes: ['1 kg', '250 g'],
      minPrice: 500,
      maxPrice: 3000,
      inStockOnly: true,
      sort: 'price-desc',
    });
    expect(parseFilters(serializeFilters(original))).toEqual(original);
  });

  it('round-trips a partially populated state', () => {
    const original = state({ categories: ['spices'], sort: 'newest' });
    expect(parseFilters(serializeFilters(original))).toEqual(original);
  });

  it('falls back to the default for an unknown sort order', () => {
    expect(parseFilters(new URLSearchParams('sort=cheapest')).sort).toBe('featured');
  });

  it('ignores non-numeric and negative price bounds', () => {
    const parsed = parseFilters(new URLSearchParams('min=abc&max=-40'));
    expect(parsed.minPrice).toBeUndefined();
    expect(parsed.maxPrice).toBeUndefined();
  });

  it('swaps a reversed price range instead of returning nothing', () => {
    const parsed = parseFilters(new URLSearchParams('min=3000&max=500'));
    expect(parsed.minPrice).toBe(500);
    expect(parsed.maxPrice).toBe(3000);
  });

  it('drops duplicate values', () => {
    const parsed = parseFilters(new URLSearchParams('category=honey&category=honey'));
    expect(parsed.categories).toEqual(['honey']);
  });

  it('reads Next.js search-param records, including repeated keys', () => {
    const params = toSearchParams({
      category: ['honey', 'saffron'],
      sort: 'price-asc',
      missing: undefined,
    });
    expect(parseFilters(params)).toEqual(
      state({ categories: ['honey', 'saffron'], sort: 'price-asc' }),
    );
  });
});

describe('active filter summary', () => {
  it('does not count the sort order as a filter', () => {
    expect(activeFilterCount(state({ sort: 'price-desc' }))).toBe(0);
  });

  it('counts each selected value, with the price range counting once', () => {
    const current = state({
      categories: ['honey', 'saffron'],
      sizes: ['1 kg'],
      minPrice: 500,
      maxPrice: 3000,
      inStockOnly: true,
    });
    expect(activeFilterCount(current)).toBe(5);
  });

  it('describes each active filter as a removable chip', () => {
    const current = state({ categories: ['honey'], sizes: ['1 kg'], inStockOnly: true });
    const chips = activeChips(current, categories);
    expect(chips.map((chip) => chip.kind)).toEqual(['category', 'size', 'stock']);
    expect(chips[0].label).toBe('Honey');
  });

  it('removes exactly the chip that was dismissed', () => {
    const current = state({ categories: ['honey', 'saffron'] });
    const chips = activeChips(current, categories);
    const next = removeChip(current, chips[0]);
    expect(next.categories).toEqual(['saffron']);
  });

  it('clears both bounds when the price chip is dismissed', () => {
    const current = state({ minPrice: 500, maxPrice: 3000 });
    const chips = activeChips(current, categories);
    expect(chips).toHaveLength(1);
    const next = removeChip(current, chips[0]);
    expect(next.minPrice).toBeUndefined();
    expect(next.maxPrice).toBeUndefined();
  });
});

describe('facets', () => {
  it('counts every category in scope', () => {
    const facets = buildFacets(products, defaultFilterState(), categories);
    const honey = facets.categories.find((option) => option.value === 'honey');
    expect(honey?.count).toBe(inCategory('honey'));
    expect(honey?.label).toBe('Honey');
  });

  it('counts a category as if it were not already selected, so another can be added', () => {
    const facets = buildFacets(products, state({ categories: ['honey'] }), categories);
    expect(facets.categories.find((option) => option.value === 'saffron')?.count).toBe(1);
  });

  it('narrows other facets by the active filters', () => {
    const facets = buildFacets(products, state({ categories: ['honey'] }), categories);
    expect(facets.sizes.find((option) => option.value === '12 ml')?.count ?? 0).toBe(0);
  });

  it('orders sizes by real magnitude rather than alphabetically', () => {
    const facets = buildFacets(products, defaultFilterState(), categories);
    const weights = facets.sizes
      .filter((option) => /\b(g|kg)$/.test(option.value))
      .map((option) => option.value);
    expect(weights.indexOf('250 g')).toBeLessThan(weights.indexOf('1 kg'));
  });

  it('reports the price bounds of the whole scope', () => {
    const facets = buildFacets(products, defaultFilterState(), categories);
    expect(facets.priceFloor).toBe(Math.min(...products.map(cheapestPrice)));
    expect(facets.priceCeiling).toBe(Math.max(...products.map(cheapestPrice)));
  });

  it('reports how many products are in stock', () => {
    const facets = buildFacets(products, defaultFilterState(), categories);
    expect(facets.inStockCount).toBe(products.filter(isInStock).length);
  });

  it('omits categories with nothing in them', () => {
    const honeyOnly = products.filter((p) => p.categoryId === 'honey');
    const facets = buildFacets(honeyOnly, defaultFilterState(), categories);
    expect(facets.categories.map((option) => option.value)).toEqual(['honey']);
  });
});
