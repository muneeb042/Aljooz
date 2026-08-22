import type { Category, Product, Size } from '../types';
import { categories as allCategories } from '@/content/categories';
import { formatINR } from '@/lib/utils/format';

/**
 * Catalogue filtering, sorting and faceting.
 *
 * Everything here is a pure function over a product list, and the whole filter
 * state round-trips through the query string — so a filtered shop view is
 * shareable, bookmarkable and restored intact by the back button.
 *
 * There is deliberately no rating filter. `content/reviews.ts` is empty, so a
 * "4 stars & up" control would be a filter that can never match anything.
 */

export type SortOrder = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export const SORT_ORDERS: ReadonlyArray<{ value: SortOrder; label: string }> = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest first' },
];

export interface FilterState {
  /** Category *slugs*, because these travel in the URL. */
  categories: string[];
  minPrice?: number;
  maxPrice?: number;
  inStockOnly: boolean;
  /** Variant labels, e.g. "250 g" — a product matches if any variant carries one. */
  sizes: string[];
  sort: SortOrder;
}

export function defaultFilterState(): FilterState {
  return { categories: [], sizes: [], inStockOnly: false, sort: 'featured' };
}

// Category slugs are what the URL carries; products reference categories by id.
const categoryIdBySlug = new Map(allCategories.map((category) => [category.slug, category.id]));

/** The price a product is advertised from — its smallest, cheapest pack. */
export function cheapestPrice(product: Product): number {
  return Math.min(...product.variants.map((variant) => variant.price));
}

export function isInStock(product: Product): boolean {
  return product.variants.some((variant) => variant.inventory > 0);
}

/* -------------------------------------------------------------------------- */
/*  Filtering                                                                  */
/* -------------------------------------------------------------------------- */

/** The facet dimensions, so a facet can count itself as if it were not applied. */
type Dimension = 'categories' | 'sizes' | 'price' | 'stock';

function matches(product: Product, state: FilterState, ignore?: Dimension): boolean {
  if (ignore !== 'categories' && state.categories.length > 0) {
    const wanted = state.categories.some(
      (slug) => categoryIdBySlug.get(slug) === product.categoryId,
    );
    if (!wanted) return false;
  }

  if (ignore !== 'sizes' && state.sizes.length > 0) {
    const wanted = product.variants.some((variant) => state.sizes.includes(variant.label));
    if (!wanted) return false;
  }

  if (ignore !== 'price') {
    const from = cheapestPrice(product);
    if (state.minPrice !== undefined && from < state.minPrice) return false;
    if (state.maxPrice !== undefined && from > state.maxPrice) return false;
  }

  if (ignore !== 'stock' && state.inStockOnly && !isInStock(product)) return false;

  return true;
}

/** Featured first, then bestsellers, then the catalogue's own order. */
function featuredRank(product: Product): number {
  if (product.featured) return 0;
  if (product.bestseller) return 1;
  return 2;
}

function sortProducts(products: Product[], sort: SortOrder): Product[] {
  // Array#sort is stable, so equal keys keep the catalogue order beneath them.
  switch (sort) {
    case 'price-asc':
      return products.sort((a, b) => cheapestPrice(a) - cheapestPrice(b));
    case 'price-desc':
      return products.sort((a, b) => cheapestPrice(b) - cheapestPrice(a));
    case 'newest':
      return products.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case 'featured':
    default:
      return products.sort((a, b) => featuredRank(a) - featuredRank(b));
  }
}

/** Filters then sorts. Never mutates the list it is given. */
export function applyFilters(products: Product[], state: FilterState): Product[] {
  return sortProducts(
    products.filter((product) => matches(product, state)),
    state.sort,
  );
}

/* -------------------------------------------------------------------------- */
/*  URL state                                                                  */
/* -------------------------------------------------------------------------- */

const PARAM = {
  category: 'category',
  size: 'size',
  min: 'min',
  max: 'max',
  stock: 'stock',
  sort: 'sort',
} as const;

const SORT_VALUES = new Set<string>(SORT_ORDERS.map((option) => option.value));

function unique(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

/** Whole rupees only; anything else is treated as "no bound". */
function parseAmount(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === '') return undefined;
  const amount = Number(raw);
  if (!Number.isFinite(amount) || amount < 0) return undefined;
  return Math.round(amount);
}

export function parseFilters(params: URLSearchParams): FilterState {
  let minPrice = parseAmount(params.get(PARAM.min));
  let maxPrice = parseAmount(params.get(PARAM.max));
  // A reversed range is a typo, not a request for nothing.
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const sort = params.get(PARAM.sort);

  return {
    categories: unique(params.getAll(PARAM.category)),
    sizes: unique(params.getAll(PARAM.size)),
    minPrice,
    maxPrice,
    inStockOnly: params.get(PARAM.stock) === '1',
    sort: sort && SORT_VALUES.has(sort) ? (sort as SortOrder) : 'featured',
  };
}

/** Defaults are omitted, so an unfiltered shop URL stays clean. */
export function serializeFilters(state: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  for (const slug of state.categories) params.append(PARAM.category, slug);
  for (const size of state.sizes) params.append(PARAM.size, size);
  if (state.minPrice !== undefined) params.set(PARAM.min, String(state.minPrice));
  if (state.maxPrice !== undefined) params.set(PARAM.max, String(state.maxPrice));
  if (state.inStockOnly) params.set(PARAM.stock, '1');
  if (state.sort !== 'featured') params.set(PARAM.sort, state.sort);
  return params;
}

/** Bridges Next.js's `searchParams` record, which repeats keys as arrays. */
export function toSearchParams(
  record: Record<string, string | string[] | undefined>,
): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(record)) {
    if (value === undefined) continue;
    for (const entry of Array.isArray(value) ? value : [value]) params.append(key, entry);
  }
  return params;
}

/* -------------------------------------------------------------------------- */
/*  Active filter summary                                                      */
/* -------------------------------------------------------------------------- */

export type ChipKind = 'category' | 'size' | 'price' | 'stock';

export interface FilterChip {
  kind: ChipKind;
  value: string;
  label: string;
}

/** Sort order is a view preference, not a filter, so it is never counted. */
export function activeFilterCount(state: FilterState): number {
  return (
    state.categories.length +
    state.sizes.length +
    (state.minPrice !== undefined || state.maxPrice !== undefined ? 1 : 0) +
    (state.inStockOnly ? 1 : 0)
  );
}

function priceChipLabel(state: FilterState): string {
  const { minPrice, maxPrice } = state;
  if (minPrice !== undefined && maxPrice !== undefined) {
    return `${formatINR(minPrice)} – ${formatINR(maxPrice)}`;
  }
  if (minPrice !== undefined) return `${formatINR(minPrice)} and above`;
  return `Up to ${formatINR(maxPrice as number)}`;
}

export function activeChips(state: FilterState, categories: Category[]): FilterChip[] {
  const nameBySlug = new Map(categories.map((category) => [category.slug, category.name]));
  const chips: FilterChip[] = [];

  for (const slug of state.categories) {
    chips.push({ kind: 'category', value: slug, label: nameBySlug.get(slug) ?? slug });
  }
  for (const size of state.sizes) {
    chips.push({ kind: 'size', value: size, label: size });
  }
  if (state.minPrice !== undefined || state.maxPrice !== undefined) {
    chips.push({ kind: 'price', value: 'price', label: priceChipLabel(state) });
  }
  if (state.inStockOnly) {
    chips.push({ kind: 'stock', value: 'stock', label: 'In stock only' });
  }

  return chips;
}

export function removeChip(state: FilterState, chip: FilterChip): FilterState {
  switch (chip.kind) {
    case 'category':
      return { ...state, categories: state.categories.filter((slug) => slug !== chip.value) };
    case 'size':
      return { ...state, sizes: state.sizes.filter((size) => size !== chip.value) };
    case 'price':
      return { ...state, minPrice: undefined, maxPrice: undefined };
    case 'stock':
      return { ...state, inStockOnly: false };
  }
}

/** Keeps the sort order — clearing filters should not reshuffle the grid. */
export function clearFilters(state: FilterState): FilterState {
  return { ...defaultFilterState(), sort: state.sort };
}

/* -------------------------------------------------------------------------- */
/*  Facets                                                                     */
/* -------------------------------------------------------------------------- */

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}

export interface Facets {
  categories: FacetOption[];
  sizes: FacetOption[];
  inStockCount: number;
  priceFloor: number;
  priceCeiling: number;
}

const UNIT_FAMILY: Record<Size['unit'], number> = { g: 0, kg: 0, ml: 1, l: 1, piece: 2 };
const UNIT_SCALE: Record<Size['unit'], number> = { g: 1, kg: 1000, ml: 1, l: 1000, piece: 1 };

/** Sorts "250 g" before "1 kg", which alphabetical ordering gets backwards. */
function sizeSortKey(size: Size): [number, number] {
  return [UNIT_FAMILY[size.unit], size.value * UNIT_SCALE[size.unit]];
}

/**
 * Option counts for the filter rail.
 *
 * Each dimension is counted as though it were not itself applied, so ticking a
 * second category widens the results by exactly the number shown beside it —
 * rather than every other option collapsing to zero after the first tick.
 */
export function buildFacets(
  products: Product[],
  state: FilterState,
  categories: Category[],
): Facets {
  const countIgnoring = (dimension: Dimension, predicate: (product: Product) => boolean) =>
    products.filter((product) => predicate(product) && matches(product, state, dimension)).length;

  const categoryOptions = categories
    .filter((category) => products.some((product) => product.categoryId === category.id))
    .map((category) => ({
      value: category.slug,
      label: category.name,
      count: countIgnoring('categories', (product) => product.categoryId === category.id),
    }));

  // Options come from the whole scope, not the filtered set, so a size never
  // disappears from under the pointer — it just reads zero.
  const sizes = new Map<string, Size>();
  for (const product of products) {
    for (const variant of product.variants) {
      if (!sizes.has(variant.label)) sizes.set(variant.label, variant.size);
    }
  }

  const sizeOptions = [...sizes.entries()]
    .sort(([, a], [, b]) => {
      const [familyA, valueA] = sizeSortKey(a);
      const [familyB, valueB] = sizeSortKey(b);
      return familyA - familyB || valueA - valueB;
    })
    .map(([label]) => ({
      value: label,
      label,
      count: countIgnoring('sizes', (product) =>
        product.variants.some((variant) => variant.label === label),
      ),
    }));

  const prices = products.map(cheapestPrice);

  return {
    categories: categoryOptions,
    sizes: sizeOptions,
    inStockCount: countIgnoring('stock', isInStock),
    priceFloor: prices.length > 0 ? Math.min(...prices) : 0,
    priceCeiling: prices.length > 0 ? Math.max(...prices) : 0,
  };
}
