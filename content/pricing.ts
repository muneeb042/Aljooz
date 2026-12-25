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
 *  EVERY PRICE HERE IS CONFIRMED. Black Forest Honey 1 kg was withdrawn on
 *  2026-09-02 — AL-JOOZ sells the 500 g jar only — which removed the one
 *  provisional figure. `priceNeedsApproval` stays as the mechanism for the next
 *  unconfirmed price: it makes that variant alone report `isDemoPricing`, so the
 *  product page and cart flag it without branding the catalogue a demo.
 *
 *  Inventory counts below are NOT real stock figures. No stock data was
 *  supplied. They act as a per-order ceiling and drive the sold-out state, and
 *  nothing on the site presents them as units left. Wire them to real stock
 *  before launch.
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
    { label: '500 g', value: 500, unit: 'g', price: 849, compareAtPrice: 899, inventory: 10 },
    { label: '1 kg', value: 1, unit: 'kg', price: 1699, compareAtPrice: 1799, inventory: 10 },
  ],
  'kashmiri-mamra-badam': [
    // Sold at MRP — the price list gives no discount, so no compare-at price.
    { label: '500 g', value: 500, unit: 'g', price: 899, inventory: 10 },
    { label: '1 kg', value: 1, unit: 'kg', price: 1799, inventory: 10 },
  ],

  // ---- Saffron ------------------------------------------------------------
  'kashmiri-saffron': [
    { label: '1 g', value: 1, unit: 'g', price: 449, compareAtPrice: 499, inventory: 10 },
    { label: '2 g', value: 2, unit: 'g', price: 899, compareAtPrice: 999, inventory: 10 },
    { label: '3 g', value: 3, unit: 'g', price: 1299, compareAtPrice: 1497, inventory: 10 },
    { label: '5 g', value: 5, unit: 'g', price: 2199, compareAtPrice: 2495, inventory: 10 },
  ],

  // ---- Honey --------------------------------------------------------------
  'black-forest-honey-500g': [
    { label: '500 g', value: 500, unit: 'g', price: 549, compareAtPrice: 699, inventory: 10 },
  ],
  'acacia-honey': [
    { label: '500 g', value: 500, unit: 'g', price: 599, compareAtPrice: 699, inventory: 10 },
  ],
  'saffron-honey': [
    // The price list specifies 500 ml for this one, not 500 g. Kept as written.
    { label: '500 ml', value: 500, unit: 'ml', price: 599, compareAtPrice: 699, inventory: 10 },
  ],

  // ---- Tea & Kahwa --------------------------------------------------------
  'kashmiri-shahi-kahwa': [
    { label: '250 g', value: 250, unit: 'g', price: 299, compareAtPrice: 385, inventory: 10 },
  ],
  'kashmiri-shahi-kahwa-sugar-free': [
    { label: '100 g', value: 100, unit: 'g', price: 349, compareAtPrice: 450, inventory: 10 },
  ],

  // ---- Spices -------------------------------------------------------------
  'hing-asafoetida': [
    { label: '50 g', value: 50, unit: 'g', price: 399, compareAtPrice: 499, inventory: 10 },
  ],
  'masala-tikki': [
    { label: '200 g', value: 200, unit: 'g', price: 249, compareAtPrice: 299, inventory: 10 },
  ],
  'kashmiri-whole-chilli': [
    { label: '500 g', value: 500, unit: 'g', price: 399, compareAtPrice: 499, inventory: 10 },
    { label: '1 kg', value: 1, unit: 'kg', price: 699, compareAtPrice: 999, inventory: 10 },
  ],
  'kashmiri-chilli-powder': [
    { label: '500 g', value: 500, unit: 'g', price: 449, compareAtPrice: 499, inventory: 10 },
    { label: '1 kg', value: 1, unit: 'kg', price: 799, compareAtPrice: 999, inventory: 10 },
  ],

  // ---- Pulses & Grains ----------------------------------------------------
  'kashmiri-rajma': [
    { label: '1 kg', value: 1, unit: 'kg', price: 449, compareAtPrice: 499, inventory: 10 },
  ],

  // ---- Traditional Foods --------------------------------------------------
  gulkand: [
    { label: '500 g', value: 500, unit: 'g', price: 399, compareAtPrice: 499, inventory: 10 },
  ],

  // ---- Natural Oils -------------------------------------------------------
  'almond-oil': [
    { label: '200 ml', value: 200, unit: 'ml', price: 499, compareAtPrice: 599, inventory: 10 },
  ],
  'apricot-oil': [
    // Set by AL-JOOZ on 2026-12-24 to match the MRP printed on the bottle, so
    // there is no higher price left to strike through.
    { label: '180 ml', value: 180, unit: 'ml', price: 350, inventory: 10 },
  ],
  'walnut-oil': [
    { label: '200 ml', value: 200, unit: 'ml', price: 399, compareAtPrice: 499, inventory: 10 },
  ],
  'lavender-oil': [
    { label: '20 ml', value: 20, unit: 'ml', price: 999, compareAtPrice: 1399, inventory: 10 },
  ],

  // ---- Wellness -----------------------------------------------------------
  'himalayan-shilajit': [
    { label: '10 g', value: 10, unit: 'g', price: 399, compareAtPrice: 499, inventory: 10 },
    { label: '30 g', value: 30, unit: 'g', price: 1149, compareAtPrice: 1499, inventory: 10 },
    { label: '50 g', value: 50, unit: 'g', price: 1899, compareAtPrice: 2499, inventory: 10 },
    { label: '100 g', value: 100, unit: 'g', price: 3799, compareAtPrice: 4899, inventory: 10 },
  ],

  // ---- Beauty & Care ------------------------------------------------------
  'kashmiri-saffron-cream': [
    { label: '50 g', value: 50, unit: 'g', price: 399, compareAtPrice: 510, inventory: 10 },
  ],
  'saffron-face-wash': [
    { label: '200 ml', value: 200, unit: 'ml', price: 449, compareAtPrice: 550, inventory: 10 },
  ],
  'rose-water': [
    { label: '200 ml', value: 200, unit: 'ml', price: 299, compareAtPrice: 399, inventory: 10 },
  ],

  // ---- Fragrance ----------------------------------------------------------
  'royal-sabaya': [
    { label: '12 ml', value: 12, unit: 'ml', price: 999, compareAtPrice: 1199, inventory: 10 },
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
