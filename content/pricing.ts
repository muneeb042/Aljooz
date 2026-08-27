import type { Variant } from '@/lib/commerce/types';

/* ===========================================================================
 *  AL-JOOZ PRICE LIST — REAL PRICES
 * ---------------------------------------------------------------------------
 *  Supplied by AL-JOOZ on 2026-08-27. `price` is the selling price, and
 *  `compareAtPrice` is the printed MRP where the two differ. Where the price
 *  list gave the same figure for both (Mamra Badam), no compare-at is set —
 *  a struck-through price equal to the selling price is a lie.
 *
 *  THIS IS THE ONLY FILE IN THE CODEBASE THAT CONTAINS A PRICE OR A SIZE.
 *  `npm run check:prices` fails the build if a price literal appears elsewhere.
 *
 *  ONE PRICE IS STILL PROVISIONAL — Black Forest Honey 1 kg, which the supplied
 *  list did not cover. It carries `priceNeedsApproval` and its variant reports
 *  `isDemoPricing: true`, so the product page and cart flag it on its own.
 *  Remove that flag once AL-JOOZ confirms the figure.
 *
 *  Inventory counts below are NOT real stock figures. No stock data was
 *  supplied; they exist so the "only N left" and out-of-stock paths have
 *  something to read. Wire them to real stock before launch.
 * ========================================================================= */

/** True only while some price in this file is still a placeholder. */
export const IS_DEMO_PRICING = false;

/** Smallest subtotal that may be checked out, in whole rupees. */
export const MINIMUM_ORDER_VALUE = 2000;

/** Flat delivery charge applied to every order, in whole rupees. */
export const DELIVERY_CHARGE = 99;

interface VariantSeed {
  label: string;
  value: number;
  unit: Variant['size']['unit'];
  /** Selling price. */
  price: number;
  /** Printed MRP, set only where it is above the selling price. */
  compareAtPrice?: number;
  inventory: number;
  /** Set where AL-JOOZ has not yet confirmed this price. */
  priceNeedsApproval?: boolean;
}

const seeds: Record<string, VariantSeed[]> = {
  // ---- Dry Fruits ---------------------------------------------------------
  'kashmiri-walnut-kernels': [
    { label: '500 g', value: 500, unit: 'g', price: 849, compareAtPrice: 899, inventory: 25 },
    { label: '1 kg', value: 1, unit: 'kg', price: 1699, compareAtPrice: 1799, inventory: 12 },
  ],
  'kashmiri-mamra-badam': [
    // Sold at MRP — the price list gives no discount, so no compare-at price.
    { label: '500 g', value: 500, unit: 'g', price: 899, inventory: 18 },
    { label: '1 kg', value: 1, unit: 'kg', price: 1799, inventory: 8 },
  ],

  // ---- Saffron ------------------------------------------------------------
  'kashmiri-saffron': [
    { label: '1 g', value: 1, unit: 'g', price: 449, compareAtPrice: 499, inventory: 50 },
    { label: '2 g', value: 2, unit: 'g', price: 899, compareAtPrice: 999, inventory: 30 },
    { label: '3 g', value: 3, unit: 'g', price: 1299, compareAtPrice: 1497, inventory: 22 },
    { label: '5 g', value: 5, unit: 'g', price: 2199, compareAtPrice: 2495, inventory: 14 },
  ],

  // ---- Honey --------------------------------------------------------------
  'black-forest-honey-500g': [
    { label: '500 g', value: 500, unit: 'g', price: 549, compareAtPrice: 699, inventory: 45 },
  ],
  'black-forest-honey-1kg': [
    // PROVISIONAL — not in the supplied price list. Awaiting confirmation.
    {
      label: '1 kg',
      value: 1,
      unit: 'kg',
      price: 999,
      compareAtPrice: 1299,
      inventory: 30,
      priceNeedsApproval: true,
    },
  ],
  'acacia-honey': [
    { label: '500 g', value: 500, unit: 'g', price: 599, compareAtPrice: 699, inventory: 40 },
  ],
  'saffron-honey': [
    // The price list specifies 500 ml for this one, not 500 g. Kept as written.
    { label: '500 ml', value: 500, unit: 'ml', price: 599, compareAtPrice: 699, inventory: 35 },
  ],

  // ---- Tea & Kahwa --------------------------------------------------------
  'kashmiri-shahi-kahwa': [
    { label: '250 g', value: 250, unit: 'g', price: 299, compareAtPrice: 385, inventory: 60 },
  ],
  'kashmiri-shahi-kahwa-sugar-free': [
    { label: '100 g', value: 100, unit: 'g', price: 349, compareAtPrice: 450, inventory: 45 },
  ],

  // ---- Spices -------------------------------------------------------------
  'hing-asafoetida': [
    { label: '50 g', value: 50, unit: 'g', price: 399, compareAtPrice: 499, inventory: 40 },
  ],
  'masala-tikki': [
    { label: '200 g', value: 200, unit: 'g', price: 249, compareAtPrice: 299, inventory: 65 },
  ],
  'kashmiri-whole-chilli': [
    { label: '500 g', value: 500, unit: 'g', price: 399, compareAtPrice: 499, inventory: 44 },
    { label: '1 kg', value: 1, unit: 'kg', price: 699, compareAtPrice: 999, inventory: 20 },
  ],
  'kashmiri-chilli-powder': [
    { label: '500 g', value: 500, unit: 'g', price: 449, compareAtPrice: 499, inventory: 48 },
    { label: '1 kg', value: 1, unit: 'kg', price: 799, compareAtPrice: 999, inventory: 24 },
  ],

  // ---- Pulses & Grains ----------------------------------------------------
  'kashmiri-rajma': [
    { label: '1 kg', value: 1, unit: 'kg', price: 449, compareAtPrice: 499, inventory: 50 },
  ],

  // ---- Traditional Foods --------------------------------------------------
  gulkand: [
    { label: '500 g', value: 500, unit: 'g', price: 399, compareAtPrice: 499, inventory: 28 },
  ],

  // ---- Natural Oils -------------------------------------------------------
  'almond-oil': [
    { label: '200 ml', value: 200, unit: 'ml', price: 499, compareAtPrice: 599, inventory: 30 },
  ],
  'apricot-oil': [
    { label: '180 ml', value: 180, unit: 'ml', price: 399, compareAtPrice: 550, inventory: 26 },
  ],
  'walnut-oil': [
    { label: '200 ml', value: 200, unit: 'ml', price: 399, compareAtPrice: 499, inventory: 20 },
  ],
  'lavender-oil': [
    { label: '20 ml', value: 20, unit: 'ml', price: 999, compareAtPrice: 1399, inventory: 22 },
  ],

  // ---- Wellness -----------------------------------------------------------
  'himalayan-shilajit': [
    { label: '10 g', value: 10, unit: 'g', price: 399, compareAtPrice: 499, inventory: 50 },
    { label: '30 g', value: 30, unit: 'g', price: 1149, compareAtPrice: 1499, inventory: 30 },
    { label: '50 g', value: 50, unit: 'g', price: 1899, compareAtPrice: 2499, inventory: 18 },
    { label: '100 g', value: 100, unit: 'g', price: 3799, compareAtPrice: 4899, inventory: 9 },
  ],

  // ---- Beauty & Care ------------------------------------------------------
  'kashmiri-saffron-cream': [
    { label: '50 g', value: 50, unit: 'g', price: 399, compareAtPrice: 510, inventory: 42 },
  ],
  'saffron-face-wash': [
    { label: '200 ml', value: 200, unit: 'ml', price: 449, compareAtPrice: 550, inventory: 58 },
  ],
  'rose-water': [
    { label: '200 ml', value: 200, unit: 'ml', price: 299, compareAtPrice: 399, inventory: 36 },
  ],

  // ---- Fragrance ----------------------------------------------------------
  'royal-sabaya': [
    { label: '12 ml', value: 12, unit: 'ml', price: 999, compareAtPrice: 1199, inventory: 25 },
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
      // Per-variant, not global: one provisional price should flag itself
      // without branding the whole catalogue a demo.
      isDemoPricing: seed.priceNeedsApproval ?? false,
    })),
  ]),
);

/** Slugs carrying at least one price AL-JOOZ has not yet confirmed. */
export const productsWithProvisionalPricing: string[] = Object.entries(seeds)
  .filter(([, list]) => list.some((seed) => seed.priceNeedsApproval))
  .map(([slug]) => slug);
