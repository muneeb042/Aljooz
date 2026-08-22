import type { Variant } from '@/lib/commerce/types';

/* ===========================================================================
 *  ⚠️  DEMO PRICING — THESE ARE NOT REAL AL-JOOZ PRICES
 * ---------------------------------------------------------------------------
 *  No prices were supplied with the product data. Every number in this file is
 *  a placeholder, chosen only to be plausible for the Indian premium market.
 *
 *  THIS IS THE ONLY FILE IN THE CODEBASE THAT CONTAINS A PRICE OR A SIZE.
 *  `npm run check:prices` fails the build if a price literal appears elsewhere.
 *
 *  To go live:
 *    1. Replace the prices and sizes below with the real price list.
 *    2. Set IS_DEMO_PRICING to false.
 *    3. Run `npm run verify`.
 *
 *  Sizes marked "from pack" are read off the real packaging photography and
 *  should be kept. Every other size is a placeholder.
 * ========================================================================= */

export const IS_DEMO_PRICING = true;

/** Free shipping at or above this subtotal, in whole rupees. Demo value. */
export const FREE_SHIPPING_THRESHOLD = 1499;

/** Flat shipping charge below the threshold, in whole rupees. Demo value. */
export const FLAT_SHIPPING_RATE = 79;

interface VariantSeed {
  label: string;
  value: number;
  unit: Variant['size']['unit'];
  price: number;
  compareAtPrice?: number;
  inventory: number;
  /** Set where the size is printed on the real packaging. */
  fromPack?: boolean;
}

const seeds: Record<string, VariantSeed[]> = {
  // ---- Dry Fruits ---------------------------------------------------------
  'kashmiri-walnut-kernels': [
    { label: '250 g', value: 250, unit: 'g', price: 899, compareAtPrice: 1050, inventory: 40 },
    { label: '500 g', value: 500, unit: 'g', price: 1699, compareAtPrice: 1950, inventory: 25 },
    { label: '1 kg', value: 1, unit: 'kg', price: 3249, inventory: 12 },
  ],
  'kashmiri-mamra-badam': [
    { label: '250 g', value: 250, unit: 'g', price: 1249, inventory: 30 },
    { label: '500 g', value: 500, unit: 'g', price: 2399, compareAtPrice: 2700, inventory: 18 },
    { label: '1 kg', value: 1, unit: 'kg', price: 4599, inventory: 8 },
  ],

  // ---- Saffron ------------------------------------------------------------
  'kashmiri-saffron': [
    { label: '1 g', value: 1, unit: 'g', price: 649, inventory: 50 },
    { label: '2 g', value: 2, unit: 'g', price: 1249, compareAtPrice: 1400, inventory: 30 },
    { label: '5 g', value: 5, unit: 'g', price: 2999, inventory: 14 },
  ],

  // ---- Honey --------------------------------------------------------------
  'black-forest-honey-500g': [
    { label: '500 g', value: 500, unit: 'g', price: 649, inventory: 45, fromPack: true },
  ],
  'black-forest-honey-1kg': [
    { label: '1 kg', value: 1, unit: 'kg', price: 1199, compareAtPrice: 1350, inventory: 30, fromPack: true },
  ],

  // ---- Tea & Kahwa --------------------------------------------------------
  'kashmiri-shahi-kahwa': [
    { label: '100 g', value: 100, unit: 'g', price: 449, inventory: 60 },
    { label: '250 g', value: 250, unit: 'g', price: 999, compareAtPrice: 1150, inventory: 35 },
  ],

  // ---- Spices -------------------------------------------------------------
  'hing-asafoetida': [
    { label: '25 g', value: 25, unit: 'g', price: 299, inventory: 70 },
    { label: '50 g', value: 50, unit: 'g', price: 549, inventory: 40 },
  ],
  'masala-tikki': [
    { label: '100 g', value: 100, unit: 'g', price: 249, inventory: 65 },
    { label: '250 g', value: 250, unit: 'g', price: 549, inventory: 32 },
  ],

  // ---- Traditional Foods --------------------------------------------------
  gulkand: [
    { label: '250 g', value: 250, unit: 'g', price: 349, inventory: 55 },
    { label: '500 g', value: 500, unit: 'g', price: 629, compareAtPrice: 700, inventory: 28 },
  ],

  // ---- Natural Oils -------------------------------------------------------
  'almond-oil': [
    { label: '100 ml', value: 100, unit: 'ml', price: 549, inventory: 50 },
    { label: '200 ml', value: 200, unit: 'ml', price: 999, compareAtPrice: 1100, inventory: 30 },
  ],
  'apricot-oil': [
    { label: '100 ml', value: 100, unit: 'ml', price: 499, inventory: 48 },
    { label: '200 ml', value: 200, unit: 'ml', price: 899, inventory: 26 },
  ],
  'walnut-oil': [
    { label: '100 ml', value: 100, unit: 'ml', price: 749, inventory: 35 },
    { label: '200 ml', value: 200, unit: 'ml', price: 1399, compareAtPrice: 1550, inventory: 20 },
  ],
  'lavender-oil': [
    { label: '15 ml', value: 15, unit: 'ml', price: 649, inventory: 44 },
    { label: '30 ml', value: 30, unit: 'ml', price: 1149, inventory: 22 },
  ],

  // ---- Wellness -----------------------------------------------------------
  'himalayan-shilajit': [
    { label: '20 g', value: 20, unit: 'g', price: 1299, inventory: 40 },
    { label: '50 g', value: 50, unit: 'g', price: 2799, compareAtPrice: 3100, inventory: 18 },
  ],

  // ---- Beauty & Care ------------------------------------------------------
  'kashmiri-saffron-cream': [
    { label: '50 g', value: 50, unit: 'g', price: 749, inventory: 42 },
  ],
  'saffron-face-wash': [
    { label: '200 ml', value: 200, unit: 'ml', price: 449, inventory: 58, fromPack: true },
  ],
  'rose-water': [
    { label: '100 ml', value: 100, unit: 'ml', price: 249, inventory: 60 },
    { label: '200 ml', value: 200, unit: 'ml', price: 429, inventory: 36 },
  ],

  // ---- Fragrance ----------------------------------------------------------
  'royal-sabaya': [
    { label: '12 ml', value: 12, unit: 'ml', price: 1499, inventory: 25 },
  ],
};

function skuFor(slug: string, seed: VariantSeed): string {
  const product = slug
    .split('-')
    .map((part) => part.slice(0, 3).toUpperCase())
    .join('');
  return `AJ-${product}-${seed.value}${seed.unit.toUpperCase()}`;
}

export const variantsByProduct: Record<string, Variant[]> = Object.fromEntries(
  Object.entries(seeds).map(([slug, list]) => [
    slug,
    list.map((seed, index) => ({
      id: `${slug}-v${index + 1}`,
      productId: slug,
      label: seed.label,
      size: { value: seed.value, unit: seed.unit },
      price: seed.price,
      compareAtPrice: seed.compareAtPrice,
      sku: skuFor(slug, seed),
      inventory: seed.inventory,
      isDemoPricing: IS_DEMO_PRICING,
    })),
  ]),
);

/** Sizes printed on the real packaging — kept when the demo prices are replaced. */
export const sizesFromPackaging: Record<string, string[]> = Object.fromEntries(
  Object.entries(seeds)
    .map(([slug, list]) => [slug, list.filter((s) => s.fromPack).map((s) => s.label)])
    .filter(([, labels]) => (labels as string[]).length > 0),
);
