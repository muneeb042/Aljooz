# AL-JOOZ Storefront Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a production-ready Next.js storefront for AL-JOOZ, a Kashmir-origin premium products brand, covering 18 real products with browsing, search, filtering, cart, checkout, editorial pages, SEO and accessibility.

**Architecture:** Static-first Next.js App Router site. All product data flows through a `CommerceRepository` interface so the local content adapter can be swapped for Shopify/Medusa without touching UI. Client JavaScript is confined to cart, search, filters, gallery and the checkout form. Product photography is pre-processed at build time from the read-only source folder into responsive AVIF/WebP.

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS v4, sharp, zod, Vitest + React Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-08-22-aljooz-storefront-design.md`

## Progress

Last updated 2026-08-22. Branch `feat/storefront`.

- [x] Task 1 — Project foundation
- [x] Task 2 — Image pipeline
- [x] Task 3 — Commerce types and repository interface
- [x] Task 4 — Content: categories, pricing, business
- [x] Task 5 — Content: the 18 products
- [x] Task 6 — Local repository adapter
- [x] Task 7 — Cart state
- [x] Task 8 — UI primitives and brand marks
- [x] Task 9 — Global layout
- [x] Task 10 — Product card and grid
- [x] Task 11 — Homepage *(user review checkpoint passed)*
- [x] Task 12 — Shop, category pages, filters and sort
- [x] Task 13 — Product detail page
- [x] Task 14 — Cart page, checkout and demo payment
- [x] Task 15 — Search
- [x] Task 16 — Editorial and support pages
- [x] Task 17 — SEO and structured data
- [x] Task 18 — Accessibility, error and loading states
- [x] Task 19 — Performance pass
- [x] Task 20 — E2E, docs and final review

State after task 16: 287 tests passing, lint and typecheck clean, production build green,
no console errors, no horizontal overflow at 390px or 1440px. Filtering, sorting, the
mobile filter sheet, the back button, the gallery, the size selector, add-to-cart and the
whole cart → checkout → confirmation flow and the search dialog were all driven through a
real browser, and the checkout route's guards were probed directly. All 18 product pages
and all 5 journal articles prerender.

**One broken internal link remains, and it is a product decision, not an oversight.**
A crawl of all 48 distinct internal links found exactly one 404: `/account`, linked from
the global header and the mobile nav since task 9. There is no account route in the spec
and no auth in scope. Either remove both links or add a page saying accounts are not yet
available — the user's call.

Two deviations from the original brief, both deliberate and agreed with the user: the
palette follows the physical packaging (black/gold on cream) rather than the brief's
proposal, and the homepage hero is a split composition rather than full-bleed, because the
source photography is portrait and ~1024px wide.

Two additions made during task 12, beyond the files the plan listed:
`components/shop/ShopLayout.tsx` owns the one piece of client state (the filter selection)
and composes the rail, toolbar and server-rendered grid, so the panel, chips and sort all
share a single optimistic state; `components/shop/CategoryRail.tsx` switches between
category landing pages with plain links. `/shop` and `/shop/[category]` render on demand
rather than statically, because the filter state lives in `searchParams` — revisit under
task 19 if it matters.

**Task 17 made one decision the user should know about: while the store is in demo mode it
refuses to be indexed at all.** `robots.txt` returns a blanket `Disallow: /` and every page
carries `noindex`, driven by `IS_DEMO_STORE` in `lib/seo/site.ts` — the OR of the existing
`IS_DEMO_PRICING` and `IS_DEMO_BUSINESS_DETAILS` flags. The announcement bar tells a human
the prices are placeholders; a crawler does not read it, and an invented price reaching a
Google shopping result is the failure the whole build is organised against. Clearing the
two content flags turns indexing on with no code change.

Four additions during task 17, beyond the files the plan listed: `lib/seo/site.ts` holds
`absoluteUrl` and the demo-store flag that both `schema.ts` and `robots.ts` need;
`components/seo/JsonLd.tsx` emits the script tag; `lib/seo/social-crop.ts` reads the
square JPEG crops; and `app/product/[slug]/opengraph-image.tsx` plus
`app/journal/[slug]/opengraph-image.tsx` draw per-item social cards. Those two exist
because pointing `og:image` at the photography hands every social platform a 1024×1536
portrait to crop into a 1.91:1 card, and the crop lands in the middle of the pack label —
the same constraint that produced the split hero, so the cards are split too. Feeding them
meant `scripts/prepare-images.mjs` now also emits `og-<index>.jpg` per frame (satori
decodes JPEG, not WebP, and cannot fetch from a server that is not running yet). The image
manifest is unchanged; the crops are found by path.

**Task 18 found five real defects, not just missing files.** axe in jsdom
(`tests/a11y.test.tsx`) and axe in a real browser (`axe-check.mjs`, 15 pages ×
2 viewports) between them turned up: the homepage had no `<title>` at all,
because `buildMetadata` returned `title: undefined` and that overrides the root
layout's default rather than falling through to it (a task 17 regression, now
covered by `tests/metadata.test.ts`); the skip link did not work, because
`<main>` had no `tabindex="-1"` and focus stayed on the link; Escape did nothing
to the header's Collections menu, which opens on hover and so trapped a keyboard
user with no way out; the product grids were `h3` directly under the page `h1`
on the shop, categories and search; and the gallery's scroll-snap stage was
reachable with a finger and not a keyboard.

**Contrast was the systematic one.** `--color-gold #c08a2e` is 2.77:1 on
`--color-paper` — it fails WCAG AA at *every* size, and the eyebrow labels used
it throughout. The brief already said gold must not carry body text on cream;
the code had drifted. A third gold, `--color-gold-ink #8c6119` (4.98:1 on
cream), now carries every piece of gold text on a light ground, and the brand
gold is left to hairlines, borders, tints and marks — `.gold-rule` is unchanged.
The footer's `text-paper/45` went to `/50` for the same reason (4.23 → 4.96 on
ink). `tests/metadata.test.ts` asserts the ratios against the tokens, so a
palette edit fails `npm run verify` rather than waiting for a browser pass.

Two verification harnesses are committed alongside `shot.mjs`: `npm run
check:a11y` runs axe over the real pages, `npm run check:keyboard` walks the
skip link, nav, gallery, drawer, filter sheet and checkout errors with the
keyboard only (16 checks). Both need a server on :3040 — start it with
`./serve.sh 3040` — so neither is in `npm run verify`. Fold them into the
Playwright suite in task 20.

**Task 19.** Next 16 no longer prints per-route sizes and its build manifest no
longer maps routes to chunks, so `perf-check.mjs` (`npm run check:perf`) loads
each route in a cold browser context and adds up what crosses the wire. Three
findings, all fixed:

- **`/checkout` shipped 68 kB of zod.** It was the only reason the browser
  downloaded a validation library at all, on the page where a slow load costs
  most. `lib/validation/checkout.ts` now builds on `zod/mini` with the
  `.check()` form — every message and every rule unchanged, all 21 validation
  tests still green — and the route went 221 kB → 168 kB, only 15 kB above the
  152 kB baseline every page pays for React, the router and the cart.
- **Three routes preloaded three or four images each.** `priorityCount` was 3
  on the shop, 4 on search, and the journal marked its first three cards
  priority on top of the hero. Every route now preloads exactly one image, the
  LCP element. (Next signals `priority` with `<link rel="preload" as="image">`,
  not `fetchpriority` — count the preloads, not the attribute.)
- **The blur placeholders were the main-thread cost.** Next renders each one as
  an inline SVG Gaussian blur; cheap for one hero, ~800 ms of style and layout
  across a grid of twenty on a throttled phone. `ProductCard` and `ArticleCard`
  dropped theirs and now rest on `bg-paper-deep`; the hero, page heroes and the
  product gallery keep theirs. Main-thread work went 3.0 s → 1.7 s.

Two console errors also went, taking Best Practices from 96 to 100: there was
no favicon (`app/icon.svg` now draws the roundel), and **`/account` finally
exists**. That link had been the site's one broken internal link since task 9.
It now resolves to a page saying plainly that there are no accounts and
checkout is a guest checkout — the same graceful-placeholder treatment every
other gap gets. Delete the page and both links together if accounts are not
coming. A crawl of all 48 internal links now finds no 404s.

Lighthouse (mobile preset, production build, `npm run check:perf` numbers
alongside): home 85 / 100 / 100 / 69, product 97 / 100 / 100 / 69, shop
87 / 100 / 100 / 66 for performance / accessibility / best practices / SEO.
CLS is 0 everywhere. **The SEO score is entirely the deliberate `noindex`** —
"Page is blocked from indexing" is the single failing audit, and it clears the
moment the demo flags do. The homepage's remaining LCP cost is 240 kB of
photography contending on Lighthouse's simulated slow 4G; observed, the hero
downloads in 320 ms. Cutting it further would mean cutting the photography the
brand is built on.

**Task 20 closes the build.** `playwright.config.ts` runs the suite against a
production build at two viewports (Desktop Chrome and Pixel 7) — never the dev
server, which compiles on demand and does not exercise the prerendering the
site depends on. `e2e/shop.spec.ts` walks the real purchase path and five
guards around it: checkout validation, search ranking (walnut must lead with
the kernels, not the oil), cart persistence across a reload, the 404, and the
demo banner. 12 tests, all green.

Two selector traps are documented in the spec itself: the size radios are
`sr-only` so the styled label must be clicked, and the checkout labels carry a
required asterisk in their text ("Full name*"), so the form is filled by input
`name` — the same contract the route handler validates — rather than by label.

`README.md` covers install, scripts, environment, the image pipeline, the
architecture decisions worth knowing before changing them, demo mode, the four
honesty guardrails that are enforced by tests, the accessibility and Lighthouse
numbers, deployment, and spec §15's launch list plus six further open decisions.

Final state: 331 unit tests, 12 e2e tests, lint, typecheck, the price guard and
the production build all green; 81 pages prerender; axe reports zero violations
across 15 pages at two viewports; 16/16 keyboard checks pass; a crawl of all 48
internal links finds no 404s; and a walk of 17 pages at 390px and 1440px shows
no horizontal overflow, no broken images, exactly one h1 per page and no
console errors.

## Global Constraints

- Repo root is `E:\Aljooz\aljooz-store`. The source asset folder `E:\Aljooz\Website` is **read-only** — never write to it, never commit its PNGs.
- Brand name is always rendered **AL-JOOZ** (capitals, hyphen). Tagline: "Naturally Premium".
- Colour tokens, exact values: `--ink #12100E`, `--gold-deep #C08A2E`, `--gold-light #E3B75A`, `--paper #F7F4EE`, `--chinar #3E4A3A`, `--text #171717`, `--muted #5C554C`.
- Gold never carries body text on cream. Gold is for hairlines, marks and large display accents only.
- Fonts: Cormorant Garamond (display) + Inter (UI/body), two weights each, via `next/font/google` self-hosted. No external font network requests.
- **All prices and all size variants live in `content/pricing.ts` and nowhere else.** No numeric price literal may appear in any component, page or other content file.
- `content/reviews.ts` ships as an empty array. No component may render a star average or `aggregateRating` while it is empty.
- Permitted trust claims, verbatim, and no others: "Product of Kashmir, India", "Hygienically Packed", "Secure Packaging", "Pan-India Delivery". Never add organic / GI / lab-tested / award / farmer-partnership claims outside verbatim product prose.
- No component library, no animation library, no state-management library, no search library.
- Every animation must be disabled under `prefers-reduced-motion: reduce`.
- Commit after every task with a conventional-commit message.

---

## File Structure

```
aljooz-store/
  app/
    layout.tsx                    root layout, fonts, header/footer, providers
    page.tsx                      homepage
    shop/page.tsx                 all products
    shop/[category]/page.tsx      category listing
    product/[slug]/page.tsx       product detail
    search/page.tsx               search results
    cart/page.tsx                 cart page
    checkout/page.tsx             checkout
    checkout/confirmation/page.tsx
    about|kashmir|sourcing|contact|faq|shipping|returns|privacy|terms/page.tsx
    journal/page.tsx  journal/[slug]/page.tsx
    not-found.tsx  error.tsx  loading.tsx
    sitemap.ts  robots.ts  opengraph-image.tsx
    api/checkout/route.ts         order creation (demo or Razorpay)
  components/
    layout/   Header, MobileNav, Footer, AnnouncementBar, SkipLink
    ui/       Button, Input, Select, Modal, Drawer, Badge, Rating, Accordion,
              Skeleton, Container, SectionHeading, Prose, Toast
    brand/    Wordmark, Roundel, GoldRule
    products/ ProductCard, ProductGrid, ProductGallery, ProductInfo,
              VariantSelector, QuantitySelector, ProductTabs, TrustRow,
              ReviewSection, RelatedProducts
    shop/     FilterPanel, FilterSheet, SortSelect, ActiveFilters, ResultCount
    cart/     CartDrawer, CartItem, CartSummary, AddToCartButton, CartBadge
    search/   SearchDialog, SearchInput, SearchResults, SearchEmptyState
    sections/ Hero, TrustStrip, FeaturedCategories, Bestsellers, ValleyStory,
              KashmirStory, JournalPreview, Newsletter
  lib/
    commerce/ types.ts, repository.ts, local/index.ts, local/queries.ts
    cart/     context.tsx, reducer.ts, storage.ts, totals.ts
    search/   index.ts (build), match.ts (runtime)
    payments/ provider.ts, razorpay.ts, demo.ts
    seo/      metadata.ts, schema.ts
    utils/    format.ts, cn.ts, slug.ts
    validation/ checkout.ts
  content/
    products.ts, pricing.ts, categories.ts, reviews.ts, faq.ts,
    business.ts, journal/*.ts, image-manifest.json
  scripts/
    prepare-images.mjs, build-search-index.mjs, check-price-literals.mjs
  public/products/<slug>/...
  tests/  unit + component tests
  e2e/    playwright specs
```

---

### Task 1: Project foundation

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `vitest.setup.ts`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `.env.example`, `README.md`
- Test: `tests/setup.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: working `npm run dev`, `npm run build`, `npm test`, `npm run lint`; CSS custom properties for every token in Global Constraints; `cn()` helper at `lib/utils/cn.ts` with signature `cn(...classes: (string | false | null | undefined)[]): string`

- [ ] **Step 1: Scaffold**

```bash
cd /e/Aljooz/aljooz-store
npm init -y
npm i next@latest react@latest react-dom@latest
npm i -D typescript @types/react @types/react-dom @types/node
npm i -D tailwindcss @tailwindcss/postcss postcss
npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
npm i -D eslint eslint-config-next
npm i -D sharp
npm i zod
```

- [ ] **Step 2: Write `app/globals.css` with the token layer**

```css
@import "tailwindcss";

@theme {
  --color-ink: #12100E;
  --color-gold: #C08A2E;
  --color-gold-light: #E3B75A;
  --color-paper: #F7F4EE;
  --color-paper-deep: #EFEAE0;
  --color-chinar: #3E4A3A;
  --color-text: #171717;
  --color-muted: #5C554C;
  --color-line: #DFD8CB;
  --font-display: var(--font-cormorant), Georgia, serif;
  --font-sans: var(--font-inter), system-ui, sans-serif;
}

html { scroll-behavior: smooth; }
body { background: var(--color-paper); color: var(--color-text); }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

- [ ] **Step 3: Write the failing test**

```ts
// tests/setup.test.ts
import { describe, it, expect } from 'vitest';
import { cn } from '../lib/utils/cn';

describe('cn', () => {
  it('joins truthy class names', () => {
    expect(cn('a', false, null, 'b')).toBe('a b');
  });
});
```

- [ ] **Step 4: Run it and watch it fail**

Run: `npx vitest run tests/setup.test.ts`
Expected: FAIL — cannot resolve `lib/utils/cn`

- [ ] **Step 5: Implement**

```ts
// lib/utils/cn.ts
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
```

- [ ] **Step 6: Verify green and that the app builds**

Run: `npx vitest run && npx next build`
Expected: test PASS, build succeeds

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "chore: scaffold Next.js app with design tokens and test harness"
```

---

### Task 2: Image pipeline

**Files:**
- Create: `scripts/prepare-images.mjs`, `content/image-manifest.json` (generated)
- Test: `tests/image-manifest.test.ts`

**Interfaces:**
- Consumes: `E:\Aljooz\Website\<PRODUCT FOLDER>\*.PNG|*.jpg`
- Produces: `content/image-manifest.json` shaped as
  `Record<string, { src: string; width: number; height: number; blurDataURL: string }[]>`
  keyed by product slug; files at `public/products/<slug>/<n>-<width>.avif|.webp`

- [ ] **Step 1: Write the folder → slug map inside the script**

```js
const FOLDER_TO_SLUG = {
  'KASHMIRI WALNUT KERNALS': 'kashmiri-walnut-kernels',
  'KASHMIRI MAMRA BADAM': 'kashmiri-mamra-badam',
  'KASHMIRI SAFFRON': 'kashmiri-saffron',
  'BLACK FOREST HONEY 1 KG': 'black-forest-honey-1kg',
  'BLACK FOREST HONEY 500 GRAM': 'black-forest-honey-500g',
  'KASHMIRI SHAHI KEHWA': 'kashmiri-shahi-kahwa',
  'HING': 'hing-asafoetida',
  'MASALA TIKKI': 'masala-tikki',
  'GULKAND': 'gulkand',
  'ALMOND OIL': 'almond-oil',
  'APRICOT OIL': 'apricot-oil',
  'WALNUT OIL': 'walnut-oil',
  'LAVENDER OIL': 'lavender-oil',
  'HIMALIYAN SHILAJIT': 'himalayan-shilajit',
  'KASHMIRI SAFFRON CREAM': 'kashmiri-saffron-cream',
  'SAFFRON FACE WASH': 'saffron-face-wash',
  'ROYAL SABAYA': 'royal-sabaya',
};

// Excluded: 'ROSE WATER' — its files duplicate SAFFRON FACE WASH.
// Rose Water renders a typographic placeholder instead (Task 5).
const EXCLUDED_FILES = new Set([
  'KASHMIRI MAMRA BADAM/ChatGPT Image Jan 12, 2026, 09_34_07 PM.png', // AI-generated
  'BLACK FOREST HONEY 1 KG/1kg fr.PNG',                               // near-duplicate
]);

const WIDTHS = [320, 480, 768, 1024, 1440];
```

- [ ] **Step 2: Implement the conversion loop**

For each mapped folder: order files front → side → back by filename heuristic (`front` first, then `side`, `top`, `ben`, then `back`); for each file emit AVIF (quality 55) and WebP (quality 72) at each width not exceeding the source width; produce a 16px-wide WebP base64 `blurDataURL`; record intrinsic width/height from the largest output. Write the manifest sorted by slug with 2-space JSON indent.

- [ ] **Step 3: Run it**

Run: `node scripts/prepare-images.mjs`
Expected: console summary listing 17 slugs, and total output size under 6 MB.

- [ ] **Step 4: Write the test**

```ts
// tests/image-manifest.test.ts
import { describe, it, expect } from 'vitest';
import manifest from '../content/image-manifest.json';

describe('image manifest', () => {
  it('covers every photographed product', () => {
    expect(Object.keys(manifest)).toHaveLength(17);
  });
  it('gives every image a blur placeholder and intrinsic size', () => {
    for (const images of Object.values(manifest)) {
      expect(images.length).toBeGreaterThan(0);
      for (const img of images) {
        expect(img.blurDataURL.startsWith('data:image/')).toBe(true);
        expect(img.width).toBeGreaterThan(0);
        expect(img.height).toBeGreaterThan(0);
      }
    }
  });
  it('excludes the AI-generated Mamra image', () => {
    const srcs = JSON.stringify(manifest);
    expect(srcs).not.toContain('ChatGPT');
  });
});
```

- [ ] **Step 5: Verify green, then commit**

```bash
npx vitest run tests/image-manifest.test.ts
git add -A && git commit -m "feat: build-time image pipeline producing responsive AVIF/WebP"
```

---

### Task 3: Commerce types and repository interface

**Files:**
- Create: `lib/commerce/types.ts`, `lib/commerce/repository.ts`, `lib/utils/format.ts`
- Test: `tests/format.test.ts`

**Interfaces:**
- Produces (later tasks depend on these exact names):

```ts
export type CategoryGroup = 'kitchen' | 'more';
export type SizeUnit = 'g' | 'kg' | 'ml' | 'l' | 'piece';

export interface Category {
  id: string; slug: string; name: string; tagline: string;
  description: string; group: CategoryGroup; order: number;
}

export interface Variant {
  id: string; productId: string; label: string;
  size: { value: number; unit: SizeUnit };
  price: number;            // whole INR rupees
  compareAtPrice?: number;
  sku: string; inventory: number;
  isDemoPricing: boolean;
}

export interface ProductImage {
  src: string; width: number; height: number;
  blurDataURL: string; alt: string; isPlaceholder?: boolean;
}

export interface Product {
  id: string; slug: string; name: string; subtitle: string;
  categoryId: string;
  shortDescription: string;
  description: string[];      // paragraphs, verbatim from source copy
  highlights: string[];
  origin: string;
  howToUse: string[];
  storage: string;
  nutrition?: { label: string; value: string }[];
  images: ProductImage[];
  variants: Variant[];
  tags: string[]; keywords: string[];
  featured: boolean; bestseller: boolean;
  copyNeedsApproval: boolean;   // true for the two honey SKUs
  createdAt: string;            // ISO date
}

export interface Review {
  id: string; productId: string; author: string; location?: string;
  rating: 1|2|3|4|5; title?: string; body: string; createdAt: string;
  verifiedPurchase: boolean;
}

export interface ReviewSummary { average: number; total: number; distribution: Record<1|2|3|4|5, number>; }

export interface CartLine { key: string; productId: string; variantId: string; quantity: number; }
export interface CartLineView extends CartLine { product: Product; variant: Variant; lineTotal: number; }
export interface CartTotals { subtotal: number; shipping: number; discount: number; total: number; itemCount: number; }

export interface SearchResult { product: Product; score: number; matchedOn: string[]; }

export interface CommerceRepository {
  getCategories(): Category[];
  getCategory(slug: string): Category | undefined;
  getProducts(): Product[];
  getProduct(slug: string): Product | undefined;
  getProductsByCategory(categorySlug: string): Product[];
  getFeatured(): Product[];
  getBestsellers(): Product[];
  getRelated(slug: string, limit: number): Product[];
  search(query: string): SearchResult[];
  getReviews(productId: string): Review[];
  getReviewSummary(productId: string): ReviewSummary | null;
}
```

- [ ] **Step 1: Write the failing test**

```ts
// tests/format.test.ts
import { describe, it, expect } from 'vitest';
import { formatINR, formatSize } from '../lib/utils/format';

describe('formatINR', () => {
  it('renders whole rupees with Indian digit grouping', () => {
    expect(formatINR(899)).toBe('₹899');
    expect(formatINR(1250)).toBe('₹1,250');
    expect(formatINR(125000)).toBe('₹1,25,000');
  });
});

describe('formatSize', () => {
  it('renders a variant size label', () => {
    expect(formatSize({ value: 500, unit: 'g' })).toBe('500 g');
    expect(formatSize({ value: 1, unit: 'kg' })).toBe('1 kg');
  });
});
```

- [ ] **Step 2: Run and watch it fail**

Run: `npx vitest run tests/format.test.ts` → FAIL, module not found

- [ ] **Step 3: Implement**

```ts
// lib/utils/format.ts
import type { SizeUnit } from '../commerce/types';

export function formatINR(rupees: number): string {
  return '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(rupees);
}

export function formatSize(size: { value: number; unit: SizeUnit }): string {
  return size.unit === 'piece'
    ? `${size.value} ${size.value === 1 ? 'piece' : 'pieces'}`
    : `${size.value} ${size.unit}`;
}
```

- [ ] **Step 4: Verify green and commit**

```bash
npx vitest run && git add -A && git commit -m "feat: commerce domain types, repository interface and INR formatting"
```

---

### Task 4: Content — categories, pricing, business

**Files:**
- Create: `content/categories.ts`, `content/pricing.ts`, `content/business.ts`, `content/reviews.ts`, `scripts/check-price-literals.mjs`
- Test: `tests/pricing.test.ts`

**Interfaces:**
- Produces: `categories: Category[]` (10 entries), `variantsByProduct: Record<string, Variant[]>`, `IS_DEMO_PRICING: boolean`, `reviews: Review[]` (empty), `business` constants

Categories, in this order — `kitchen` group: `dry-fruits` (Dry Fruits), `saffron` (Saffron), `honey` (Honey), `tea-kahwa` (Tea & Kahwa), `spices` (Spices), `traditional-foods` (Traditional Foods); `more` group: `natural-oils` (Natural Oils), `wellness` (Wellness), `beauty-care` (Beauty & Care), `fragrance` (Fragrance).

- [ ] **Step 1: Write `content/pricing.ts` with the mandatory header**

```ts
/* ============================================================================
 * ⚠️  DEMO PRICING — NOT REAL AL-JOOZ PRICES
 * ----------------------------------------------------------------------------
 * No prices were supplied with the product data. Every number below is a
 * placeholder chosen to be plausible for the Indian premium market.
 * THIS IS THE ONLY FILE IN THE CODEBASE THAT CONTAINS PRICES OR SIZES.
 * Replace the values, set IS_DEMO_PRICING to false, and the whole site updates.
 *
 * Sizes marked (from pack) are read off the real packaging photography.
 * All other sizes are placeholders.
 * ==========================================================================*/
export const IS_DEMO_PRICING = true;
```

Then `variantsByProduct`. Real sizes that must be preserved: `black-forest-honey-1kg` → 1 kg (from pack); `black-forest-honey-500g` → 500 g (from pack); `saffron-face-wash` → 200 ml (from pack). Dry fruits get 250 g / 500 g / 1 kg. Saffron gets 1 g / 2 g / 5 g. Oils get 100 ml / 200 ml. Kahwa, gulkand, hing, masala, shilajit, cream, rose water, sabaya each get one or two plausible sizes. Every variant carries `isDemoPricing: IS_DEMO_PRICING`.

- [ ] **Step 2: Write the guard script**

`scripts/check-price-literals.mjs` greps `app/`, `components/`, `content/` (excluding `pricing.ts`) for `₹` followed by a digit and for `price:` followed by a numeric literal. Exit 1 with the offending file and line if found.

- [ ] **Step 3: Write the failing test**

```ts
// tests/pricing.test.ts
import { describe, it, expect } from 'vitest';
import { variantsByProduct, IS_DEMO_PRICING } from '../content/pricing';
import { categories } from '../content/categories';
import { reviews } from '../content/reviews';

describe('pricing data', () => {
  it('covers all 18 products', () => {
    expect(Object.keys(variantsByProduct)).toHaveLength(18);
  });
  it('gives every variant a positive price and unique sku', () => {
    const skus = new Set<string>();
    for (const variants of Object.values(variantsByProduct)) {
      expect(variants.length).toBeGreaterThan(0);
      for (const v of variants) {
        expect(v.price).toBeGreaterThan(0);
        expect(v.isDemoPricing).toBe(IS_DEMO_PRICING);
        expect(skus.has(v.sku)).toBe(false);
        skus.add(v.sku);
      }
    }
  });
  it('keeps the real pack sizes', () => {
    expect(variantsByProduct['black-forest-honey-1kg'][0].size).toEqual({ value: 1, unit: 'kg' });
    expect(variantsByProduct['black-forest-honey-500g'][0].size).toEqual({ value: 500, unit: 'g' });
    expect(variantsByProduct['saffron-face-wash'][0].size).toEqual({ value: 200, unit: 'ml' });
  });
});

describe('categories', () => {
  it('has six kitchen categories leading and four secondary', () => {
    expect(categories.filter(c => c.group === 'kitchen')).toHaveLength(6);
    expect(categories.filter(c => c.group === 'more')).toHaveLength(4);
  });
});

describe('reviews', () => {
  it('ships empty so no fake ratings can render', () => {
    expect(reviews).toEqual([]);
  });
});
```

- [ ] **Step 4: Run, make green, commit**

```bash
npx vitest run tests/pricing.test.ts && node scripts/check-price-literals.mjs
git add -A && git commit -m "feat: category taxonomy, demo pricing file and price-literal guard"
```

---

### Task 5: Content — the 18 products

**Files:**
- Create: `content/products.ts`
- Test: `tests/products.test.ts`

**Interfaces:**
- Consumes: `content/pricing.ts`, `content/image-manifest.json`, `lib/commerce/types.ts`
- Produces: `products: Product[]` — 18 entries, images resolved from the manifest, variants joined from pricing

Product prose is transcribed from `E:\Aljooz\Website\<FOLDER>\Description.txt`, stripped of emoji, split into paragraphs, with the bullet lists becoming `highlights` and the "How to Use" list becoming `howToUse`. Wording is preserved — do not rewrite claims. The two honey SKUs get copy drafted in the same voice with `copyNeedsApproval: true`; every other product has `copyNeedsApproval: false`.

Rose Water has no manifest entry: give it a single `ProductImage` with `isPlaceholder: true`, `src: '/products/placeholder.svg'`, and alt text "AL-JOOZ Rose Water — product photography coming soon".

- [ ] **Step 1: Write the failing test**

```ts
// tests/products.test.ts
import { describe, it, expect } from 'vitest';
import { products } from '../content/products';
import { categories } from '../content/categories';

const BANNED_OUTSIDE_PROSE = ['GI tag', 'certified organic', 'award-winning'];

describe('product catalogue', () => {
  it('has exactly 18 products with unique slugs', () => {
    expect(products).toHaveLength(18);
    expect(new Set(products.map(p => p.slug)).size).toBe(18);
  });
  it('assigns every product to a real category', () => {
    const ids = new Set(categories.map(c => c.id));
    for (const p of products) expect(ids.has(p.categoryId)).toBe(true);
  });
  it('gives every product at least one image and one variant', () => {
    for (const p of products) {
      expect(p.images.length).toBeGreaterThan(0);
      expect(p.variants.length).toBeGreaterThan(0);
      expect(p.images[0].alt.length).toBeGreaterThan(10);
    }
  });
  it('marks only Rose Water as placeholder imagery', () => {
    const placeholders = products.filter(p => p.images[0].isPlaceholder);
    expect(placeholders.map(p => p.slug)).toEqual(['rose-water']);
  });
  it('flags only the two honey SKUs as needing copy approval', () => {
    expect(products.filter(p => p.copyNeedsApproval).map(p => p.slug).sort())
      .toEqual(['black-forest-honey-1kg', 'black-forest-honey-500g']);
  });
  it('never invents certifications in short descriptions', () => {
    for (const p of products) {
      for (const banned of BANNED_OUTSIDE_PROSE) {
        expect(p.shortDescription.toLowerCase()).not.toContain(banned.toLowerCase());
      }
    }
  });
  it('finds walnut products by keyword', () => {
    const walnut = products.filter(p => p.keywords.includes('walnut'));
    expect(walnut.map(p => p.slug).sort()).toEqual(['kashmiri-walnut-kernels', 'walnut-oil']);
  });
});
```

- [ ] **Step 2: Run, implement `content/products.ts`, verify green**

Run: `npx vitest run tests/products.test.ts`

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: 18-product catalogue transcribed from supplied source copy"
```

---

### Task 6: Local repository adapter

**Files:**
- Create: `lib/commerce/local/index.ts`, `lib/commerce/local/queries.ts`, `lib/search/match.ts`
- Test: `tests/repository.test.ts`, `tests/search.test.ts`

**Interfaces:**
- Produces: `export const repo: CommerceRepository` — the single import every page uses (`import { repo } from '@/lib/commerce/local'`)
- `match.ts` produces `scoreProduct(product: Product, query: string): { score: number; matchedOn: string[] }` — name match 10, keyword 6, category 4, tag 3, description 1; case-insensitive substring on normalised strings.

- [ ] **Step 1: Write the failing tests**

```ts
// tests/search.test.ts
import { describe, it, expect } from 'vitest';
import { repo } from '../lib/commerce/local';

describe('search', () => {
  it('returns both walnut products for "walnut"', () => {
    const slugs = repo.search('walnut').map(r => r.product.slug);
    expect(slugs).toContain('kashmiri-walnut-kernels');
    expect(slugs).toContain('walnut-oil');
  });
  it('ranks a name match above a description match', () => {
    const results = repo.search('saffron');
    expect(results[0].product.slug).toBe('kashmiri-saffron');
  });
  it('matches by category name', () => {
    expect(repo.search('honey').length).toBeGreaterThanOrEqual(2);
  });
  it('returns nothing for a nonsense query', () => {
    expect(repo.search('zzzqqq')).toEqual([]);
  });
  it('ignores case and surrounding whitespace', () => {
    expect(repo.search('  WALNUT  ').length).toBe(repo.search('walnut').length);
  });
});

// tests/repository.test.ts
import { describe, it, expect } from 'vitest';
import { repo } from '../lib/commerce/local';

describe('repository', () => {
  it('finds a product by slug', () => {
    expect(repo.getProduct('kashmiri-saffron')?.name).toContain('Saffron');
  });
  it('returns undefined for an unknown slug', () => {
    expect(repo.getProduct('nope')).toBeUndefined();
  });
  it('lists products in a category', () => {
    expect(repo.getProductsByCategory('dry-fruits')).toHaveLength(2);
  });
  it('returns related products from the same category, excluding self', () => {
    const related = repo.getRelated('kashmiri-walnut-kernels', 4);
    expect(related.map(p => p.slug)).not.toContain('kashmiri-walnut-kernels');
    expect(related.length).toBeGreaterThan(0);
  });
  it('returns null review summary while there are no reviews', () => {
    expect(repo.getReviewSummary('kashmiri-saffron')).toBeNull();
  });
});
```

- [ ] **Step 2: Implement, verify green, commit**

`getRelated` fills from the same category first, then the same group, never repeating the source product. `getReviewSummary` returns `null` when the product has zero reviews — never a zeroed summary.

```bash
npx vitest run && git add -A && git commit -m "feat: local commerce repository with keyword search scoring"
```

---

### Task 7: Cart state

**Files:**
- Create: `lib/cart/reducer.ts`, `lib/cart/totals.ts`, `lib/cart/storage.ts`, `lib/cart/context.tsx`
- Test: `tests/cart-reducer.test.ts`, `tests/cart-totals.test.ts`

**Interfaces:**
- Produces:
```ts
export type CartAction =
  | { type: 'add'; productId: string; variantId: string; quantity: number }
  | { type: 'setQuantity'; key: string; quantity: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' }
  | { type: 'hydrate'; lines: CartLine[] };
export function cartReducer(state: CartLine[], action: CartAction): CartLine[];
export function lineKey(productId: string, variantId: string): string;  // `${productId}::${variantId}`
export function computeTotals(lines: CartLineView[], opts?: { discount?: number }): CartTotals;
export const FREE_SHIPPING_THRESHOLD: number;  // imported from content/pricing.ts
```
- `useCart()` from `context.tsx` returns `{ lines, view, totals, add, setQuantity, remove, clear, isOpen, open, close }`

- [ ] **Step 1: Write the failing tests**

```ts
// tests/cart-reducer.test.ts
import { describe, it, expect } from 'vitest';
import { cartReducer, lineKey } from '../lib/cart/reducer';

const K = lineKey('p1', 'v1');

describe('cartReducer', () => {
  it('adds a new line', () => {
    const s = cartReducer([], { type: 'add', productId: 'p1', variantId: 'v1', quantity: 2 });
    expect(s).toEqual([{ key: K, productId: 'p1', variantId: 'v1', quantity: 2 }]);
  });
  it('merges a repeat add of the same variant', () => {
    let s = cartReducer([], { type: 'add', productId: 'p1', variantId: 'v1', quantity: 2 });
    s = cartReducer(s, { type: 'add', productId: 'p1', variantId: 'v1', quantity: 3 });
    expect(s).toHaveLength(1);
    expect(s[0].quantity).toBe(5);
  });
  it('keeps different variants of one product as separate lines', () => {
    let s = cartReducer([], { type: 'add', productId: 'p1', variantId: 'v1', quantity: 1 });
    s = cartReducer(s, { type: 'add', productId: 'p1', variantId: 'v2', quantity: 1 });
    expect(s).toHaveLength(2);
  });
  it('removes a line when quantity is set to zero', () => {
    let s = cartReducer([], { type: 'add', productId: 'p1', variantId: 'v1', quantity: 1 });
    s = cartReducer(s, { type: 'setQuantity', key: K, quantity: 0 });
    expect(s).toEqual([]);
  });
  it('never lets quantity go negative', () => {
    let s = cartReducer([], { type: 'add', productId: 'p1', variantId: 'v1', quantity: 1 });
    s = cartReducer(s, { type: 'setQuantity', key: K, quantity: -5 });
    expect(s).toEqual([]);
  });
  it('clears everything', () => {
    let s = cartReducer([], { type: 'add', productId: 'p1', variantId: 'v1', quantity: 1 });
    expect(cartReducer(s, { type: 'clear' })).toEqual([]);
  });
});
```

```ts
// tests/cart-totals.test.ts
import { describe, it, expect } from 'vitest';
import { computeTotals } from '../lib/cart/totals';

const line = (price: number, qty: number, i: number) => ({
  key: `k${i}`, productId: `p${i}`, variantId: `v${i}`, quantity: qty,
  product: {} as never, variant: { price } as never, lineTotal: price * qty,
});

describe('computeTotals', () => {
  it('sums line totals and counts items', () => {
    const t = computeTotals([line(899, 2, 1), line(250, 1, 2)]);
    expect(t.subtotal).toBe(2048);
    expect(t.itemCount).toBe(3);
  });
  it('charges shipping below the free threshold', () => {
    expect(computeTotals([line(100, 1, 1)]).shipping).toBeGreaterThan(0);
  });
  it('gives free shipping at or above the threshold', () => {
    expect(computeTotals([line(5000, 1, 1)]).shipping).toBe(0);
  });
  it('subtracts a discount and never returns a negative total', () => {
    const t = computeTotals([line(100, 1, 1)], { discount: 10_000 });
    expect(t.total).toBe(0);
  });
  it('returns zeroes for an empty cart', () => {
    expect(computeTotals([])).toEqual({ subtotal: 0, shipping: 0, discount: 0, total: 0, itemCount: 0 });
  });
});
```

- [ ] **Step 2: Implement reducer, totals, localStorage persistence (key `aljooz.cart.v1`, guarded with try/catch and a schema version), and the context provider**

- [ ] **Step 3: Verify green and commit**

```bash
npx vitest run && git add -A && git commit -m "feat: variant-aware cart state with persistence and totals"
```

---

### Task 8: UI primitives and brand marks

**Files:**
- Create: `components/ui/{Button,Input,Select,Badge,Rating,Drawer,Modal,Accordion,Skeleton,Container,SectionHeading,Prose}.tsx`, `components/brand/{Wordmark,Roundel,GoldRule}.tsx`
- Test: `tests/ui-button.test.tsx`, `tests/ui-drawer.test.tsx`

**Interfaces:**
- Produces: `Button` with `variant: 'primary' | 'secondary' | 'ghost'` and `size: 'sm' | 'md' | 'lg'`, rendering `<button>` or `<a>` via an `as` prop; `Drawer` with `{ open, onClose, side: 'right' | 'bottom', title, children }` implementing focus trap, focus restore, Escape-to-close, `role="dialog"`, `aria-modal="true"`.

`Wordmark` renders AL-JOOZ in Cormorant with letterspacing. `Roundel` is an inline SVG of the black circle with gold ring text "PURE · NATURAL · AUTHENTIC" — drawn, not an image file, so it stays crisp and costs no request.

- [ ] **Step 1: Write the failing tests**

```tsx
// tests/ui-drawer.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Drawer } from '../components/ui/Drawer';

describe('Drawer', () => {
  it('exposes an accessible dialog with its title', () => {
    render(<Drawer open onClose={() => {}} title="Your cart"><p>body</p></Drawer>);
    expect(screen.getByRole('dialog', { name: 'Your cart' })).toBeTruthy();
  });
  it('closes on Escape', async () => {
    const onClose = vi.fn();
    render(<Drawer open onClose={onClose} title="Your cart"><p>body</p></Drawer>);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
  it('renders nothing when closed', () => {
    render(<Drawer open={false} onClose={() => {}} title="Your cart"><p>body</p></Drawer>);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
```

- [ ] **Step 2: Implement, verify green, commit**

```bash
npx vitest run && git add -A && git commit -m "feat: UI primitives and AL-JOOZ brand marks"
```

---

### Task 9: Global layout — header, mobile nav, footer, cart drawer

**Files:**
- Create: `components/layout/{Header,MobileNav,Footer,AnnouncementBar,SkipLink}.tsx`, `components/cart/{CartDrawer,CartItem,CartBadge}.tsx`
- Modify: `app/layout.tsx`
- Test: `tests/header.test.tsx`, `tests/cart-drawer.test.tsx`

**Interfaces:**
- Consumes: `useCart()` (Task 7), `repo.getCategories()` (Task 6), `Drawer` (Task 8)
- Produces: `<Header />`, `<Footer />`, `<MobileNav />` mounted in the root layout

Header: transparent over the homepage hero, solid `--ink` once scrolled past 80px, always solid on other routes. Nav — Shop, Collections (dropdown listing kitchen categories then a "More from Kashmir" column), Our Story, From Kashmir, Journal. Right — search trigger, account link, cart button with badge. Mobile: bottom bar with Home, Shop, Search, Cart, Account, minimum 44px targets.

Footer columns exactly as the brief: Shop / About / Support / Legal, plus contact block and newsletter form from `content/business.ts`.

- [ ] **Step 1: Write the failing tests**

```tsx
// tests/cart-drawer.test.tsx — asserts the empty state shows a
// "Your cart is empty" message and a "Continue shopping" link,
// and that the badge is hidden (not zero) when the cart is empty.
```

- [ ] **Step 2: Implement, verify green, commit**

```bash
npx vitest run && git add -A && git commit -m "feat: global header, mobile nav, footer and cart drawer"
```

---

### Task 10: Product card and grid

**Files:**
- Create: `components/products/{ProductCard,ProductGrid}.tsx`, `components/cart/AddToCartButton.tsx`
- Test: `tests/product-card.test.tsx`

**Interfaces:**
- Produces: `<ProductCard product={product} priority?={boolean} />`, `<ProductGrid products={Product[]} columns?={2|3|4} />`

Card contents: image (4:5, `next/image` with `blurDataURL`, zoom on hover), name, subtitle, price from the default variant, `compareAtPrice` struck through when present, size label, Add to Cart. **No star rating renders while `content/reviews.ts` is empty.**

- [ ] **Step 1: Write the failing test**

```tsx
// tests/product-card.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProductCard } from '../components/products/ProductCard';
import { repo } from '../lib/commerce/local';

const product = repo.getProduct('kashmiri-walnut-kernels')!;

describe('ProductCard', () => {
  it('shows the name, size and formatted price', () => {
    render(<ProductCard product={product} />);
    expect(screen.getByText(/Walnut Kernels/i)).toBeTruthy();
    expect(screen.getByText(/^₹/)).toBeTruthy();
  });
  it('shows no star rating while there are no reviews', () => {
    render(<ProductCard product={product} />);
    expect(screen.queryByLabelText(/out of 5/i)).toBeNull();
  });
  it('links to the product page by slug', () => {
    render(<ProductCard product={product} />);
    const link = screen.getByRole('link', { name: new RegExp(product.name, 'i') });
    expect(link.getAttribute('href')).toBe('/product/kashmiri-walnut-kernels');
  });
  it('gives the image descriptive alt text', () => {
    render(<ProductCard product={product} />);
    expect(screen.getByRole('img').getAttribute('alt')!.length).toBeGreaterThan(10);
  });
});
```

- [ ] **Step 2: Implement, verify green, commit**

```bash
npx vitest run && git add -A && git commit -m "feat: premium product card and responsive grid"
```

---

### Task 11: Homepage — REVIEW CHECKPOINT

**Files:**
- Create: `components/sections/{Hero,TrustStrip,FeaturedCategories,Bestsellers,ValleyStory,KashmirStory,JournalPreview,Newsletter}.tsx`
- Modify: `app/page.tsx`
- Test: `tests/homepage.test.tsx`

Hero: full-bleed dark product photograph (the Shahi Kahwa samovar shot — it carries carpet, copper and saffron in one frame), `priority` loaded, headline "The Finest of Kashmir, Delivered to Your Door." in Cormorant, supporting line, "Shop Kashmir" primary and "Our Story" secondary CTAs. Nothing else in the hero.

Trust strip: the four permitted claims, thin gold rules between, no boxes.

Featured categories: six kitchen categories as large photographic tiles, then a quieter "More from Kashmir" row of four.

Bestsellers: eight products, 4 columns desktop / 2 mobile.

Valley story and Kashmir story: editorial two-column image + prose sections, no marketing superlatives.

- [ ] **Step 1: Write the failing test** asserting exactly one `h1`, the four trust claims present verbatim, and that the hero image carries `priority`.

- [ ] **Step 2: Implement, verify green, run `npx next build && npx next start` and screenshot at 390px and 1440px**

- [ ] **Step 3: Commit, then STOP and show the user the homepage before continuing**

```bash
git add -A && git commit -m "feat: homepage with hero, trust strip, categories, bestsellers and editorial sections"
```

---

### Task 12: Shop, category pages, filters and sort

**Files:**
- Create: `app/shop/page.tsx`, `app/shop/[category]/page.tsx`, `components/shop/{FilterPanel,FilterSheet,SortSelect,ActiveFilters,ResultCount}.tsx`, `lib/commerce/local/filters.ts`
- Test: `tests/filters.test.ts`

**Interfaces:**
- Produces:
```ts
export interface FilterState {
  categories: string[]; minPrice?: number; maxPrice?: number;
  inStockOnly: boolean; sizes: string[];
  sort: 'featured' | 'price-asc' | 'price-desc' | 'newest';
}
export function applyFilters(products: Product[], state: FilterState): Product[];
export function parseFilters(params: URLSearchParams): FilterState;
export function serializeFilters(state: FilterState): URLSearchParams;
```

Filter state lives in the URL so results are shareable and the back button works. Rating filter is omitted while reviews are empty — an empty filter control would be dishonest UI.

- [x] **Step 1: Write the failing test** covering: category filter, price range (uses the cheapest variant), in-stock filter, each sort order, round-tripping through `serializeFilters`/`parseFilters`, and an empty result for impossible filters.

- [x] **Step 2: Implement. Desktop shows a sticky left filter rail; mobile shows a "Filter" button opening a bottom-sheet `Drawer`.**

- [x] **Step 3: Verify green and commit**

```bash
npx vitest run && git add -A && git commit -m "feat: shop and category pages with URL-driven filters and sort"
```

Notes from the build: facet counts exclude their own dimension, so ticking a second
category widens the grid by exactly the number shown beside it. The pack-size facet
collapses after six options — across the whole catalogue it runs to fifteen, most with a
count of one. Filter checkboxes carry an explicit `aria-label` ("Honey (2 products)");
composed from the label and count, the accessible name came out as "Honey2".

---

### Task 13: Product detail page

**Files:**
- Create: `app/product/[slug]/page.tsx`, `components/products/{ProductGallery,ProductInfo,VariantSelector,QuantitySelector,ProductTabs,TrustRow,ReviewSection,RelatedProducts}.tsx`
- Test: `tests/product-page.test.tsx`, `tests/variant-selector.test.tsx`

Layout: sticky gallery left (thumbnail rail on desktop, swipe + dots on mobile), info right. Tabs: Description, Origin, How to Use, Storage, Shipping — plus Nutrition only where nutrition data exists. `generateStaticParams` over all 18 slugs.

Review section renders the empty state: "No reviews yet" and a short honest line. No average, no distribution bars, no `aggregateRating` in JSON-LD.

- [x] **Step 1: Write the failing tests** — variant switching updates the displayed price and size; quantity selector floors at 1; Add to Cart adds the selected variant; the tab list is keyboard navigable; the review empty state renders and no rating appears.

- [x] **Step 2: Implement, verify green, commit**

```bash
npx vitest run && git add -A && git commit -m "feat: product detail page with gallery, variants, tabs and honest review state"
```

Notes from the build:

- The gallery is **one** scroll-snap stage, not a desktop copy plus a mobile copy — a
  hidden second copy of every full-size photograph is bandwidth nobody sees. Thumbnails
  and dots both scroll that stage.
- The stage takes its aspect ratio from the first photograph. Two products were shot
  landscape (masala-tikki, black-forest-honey-1kg at 1440×960); forcing them into the 4:5
  portrait frame cropped away nearly half the picture.
- `viewLabel` in `content/products.ts` now numbers the detail views. Products with four
  photographs were giving two of them the identical alt text "detail view".
- `AddToCartButton` gained an optional `onAdded`, so the PDP can reset its quantity to 1
  after an add without duplicating the add logic.
- Filter and size controls carry an explicit `aria-label`. Composed from their child
  elements the accessible names came out as "Honey2" and "250 g₹899".
- **Nutrition tab never renders**: the kahwa tin has a nutrition panel printed on the back
  of the pack, but no `nutrition` data exists in the catalogue for any product. The tab is
  implemented and appears as soon as data is added. Worth raising with the user.

---

### Task 14: Cart page, checkout and demo payment

**Files:**
- Create: `app/cart/page.tsx`, `app/checkout/page.tsx`, `app/checkout/confirmation/page.tsx`, `app/api/checkout/route.ts`, `components/cart/CartSummary.tsx`, `lib/validation/checkout.ts`, `lib/payments/{provider.ts,razorpay.ts,demo.ts}`
- Test: `tests/checkout-validation.test.ts`

**Interfaces:**
- Produces:
```ts
export const checkoutSchema: z.ZodSchema<CheckoutInput>;   // zod
export interface PaymentProvider {
  readonly mode: 'live' | 'demo';
  createOrder(input: { amount: number; currency: 'INR'; receipt: string }): Promise<{ orderId: string; mode: 'live'|'demo' }>;
}
export function getPaymentProvider(): PaymentProvider;  // razorpay when keys present, else demo
```

Validation rules: name 2–60 chars; Indian phone `/^[6-9]\d{9}$/`; email RFC-ish; address line 1 required; city and state required; PIN `/^[1-9]\d{5}$/`.

Demo mode renders a persistent, unmistakable notice — "Demo mode: no payment will be taken and no order will be dispatched" — on the checkout and confirmation pages.

- [x] **Step 1: Write the failing test**

```ts
// tests/checkout-validation.test.ts
import { describe, it, expect } from 'vitest';
import { checkoutSchema } from '../lib/validation/checkout';

const valid = {
  fullName: 'Ayesha Khan', phone: '9812345678', email: 'a@example.com',
  address1: '12 Boulevard Road', city: 'Srinagar', state: 'Jammu and Kashmir',
  pincode: '190001', paymentMethod: 'upi' as const,
};

describe('checkoutSchema', () => {
  it('accepts a valid Indian address', () => {
    expect(checkoutSchema.safeParse(valid).success).toBe(true);
  });
  it('rejects a phone number starting below 6', () => {
    expect(checkoutSchema.safeParse({ ...valid, phone: '5812345678' }).success).toBe(false);
  });
  it('rejects a PIN code starting with zero', () => {
    expect(checkoutSchema.safeParse({ ...valid, pincode: '090001' }).success).toBe(false);
  });
  it('rejects a malformed email', () => {
    expect(checkoutSchema.safeParse({ ...valid, email: 'nope' }).success).toBe(false);
  });
  it('reports the field path for each error', () => {
    const r = checkoutSchema.safeParse({ ...valid, pincode: '1' });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].path).toEqual(['pincode']);
  });
});
```

- [x] **Step 2: Implement, verify green, commit**

```bash
npx vitest run && git add -A && git commit -m "feat: cart page, validated checkout and demo-mode payment provider"
```

Notes from the build:

- **The browser never sends an amount.** It sends product ids, variant ids and quantities;
  the route resolves every price from the catalogue itself. Verified by posting a
  `total: 1` alongside a real line — the response priced it at the real figure and ignored
  the smuggled one.
- `lib/cart/resolve.ts` is new and holds the one copy of "raw lines → priced lines",
  shared by the cart context and the checkout route, so the cart a customer sees and the
  order the server prices cannot drift apart.
- `lib/checkout/last-order.ts` is new. There is no order database, so the confirmation page
  reads the placed order from **sessionStorage**. The consequence is deliberate: a fresh
  tab says it cannot find the order rather than inventing one. Its snapshot getter caches
  against the raw string because `useSyncExternalStore` re-renders for ever otherwise.
- Server-side field errors are returned keyed to the form's own input names
  (`fieldErrors(parsed, { strip: 'customer.' })`). Without that a server-only rejection
  would key to `customer.phone`, which no input carries, and the message would go unseen.
- Three client components beyond the plan's file list — `CartView`, `CheckoutForm`,
  `OrderConfirmation` — so each page stays a server shell that can still export `metadata`.
  `DemoModeNotice` is shared between checkout and confirmation.
- `/checkout` is `force-dynamic`: whether a payment provider is configured is a fact about
  the deployment, not about the build.
- **No coupon UI**, though the cart state supports one. No real coupon codes exist, and a
  box that can only ever answer "invalid code" is worse than no box. Add it with the codes.
- **No card details are collected anywhere.** In live mode Razorpay's hosted checkout takes
  them; in demo mode there is nothing to take. `lib/payments/razorpay.ts` is written to the
  documented REST contract but is untested against the live API — no credentials exist.

---

### Task 15: Search

**Files:**
- Create: `app/search/page.tsx`, `components/search/{SearchDialog,SearchInput,SearchResults,SearchEmptyState}.tsx`, `scripts/build-search-index.mjs`
- Test: `tests/search-ui.test.tsx`

Header search opens a dialog (Cmd/Ctrl-K and click), showing results as you type against the static index. `/search?q=` renders the same results server-side for shareability and SEO. Empty state suggests the six kitchen categories rather than showing a bare "no results".

- [x] **Step 1: Write the failing test** — typing "walnut" lists both walnut products; a nonsense query shows the empty state with category suggestions; the dialog closes on Escape and restores focus to the trigger.

- [x] **Step 2: Implement, verify green, commit**

```bash
npx vitest run && git add -A && git commit -m "feat: instant search dialog and search results page"
```

Notes from the build:

- **`scripts/build-search-index.mjs` was not written.** A `.mjs` script cannot import the
  TypeScript content modules, so it would need its own copy of the catalogue — a second
  source of truth for the thing most likely to drift. `app/search-index.json/route.ts` with
  `dynamic = 'force-static'` prerenders the identical artifact from the same modules every
  page reads. 22 KB, 6.6 KB gzipped, fetched once on the first keystroke.
- Scoring was refactored around a `SearchDocument`, so the browser ranks the static index
  with the very code the server ranks the catalogue with. A test asserts the two orders are
  identical for a spread of queries.
- **Ranking changed, and this is a product decision worth reviewing.** A bare ingredient
  query answered with the wrong shelf: "walnut" led with Walnut Oil over the walnut
  kernels, "almond" with Almond Oil over the Mamra almonds — both purely on a partial
  subtitle match. `KITCHEN_FIRST_BONUS` now encodes the food-first taxonomy decision in
  scoring. A genuine name match still wins, so "walnut oil" still leads with Walnut Oil.
- `components/ui/Modal.tsx` was added (it was already in the planned file structure) and
  the focus trap, Escape handling, scroll lock and focus restore were extracted to
  `lib/hooks/use-modal-behaviour.ts`, shared with the cart drawer. A focus trap is exactly
  the thing that rots when copied.
- **`autoFocus` broke focus restore.** It fires in the commit phase, before the modal
  records what to restore, so the dialog remembered its own input rather than the trigger
  and Escape dropped focus to the body. The modal does the focusing now.
- Reopening the dialog kept the previous query with the cursor at its end, so the next
  thing typed silently appended ("zzzqqq" + "saffron"). Found only by driving a browser;
  the query is cleared on close, with a test.
- `SearchDialog` owns its own trigger, so the header renders one component rather than
  wiring a button to a dialog through shared state. It is a `<button>`: the trigger needs
  JavaScript, but `/search` is a normal page reachable from the mobile nav and by URL.
- `?q=` result pages are `noindex, follow`. Thin content that would compete with the
  category pages; the bare `/search` page stays indexable.

---

### Task 16: Editorial and support pages

**Files:**
- Create: `app/{about,kashmir,sourcing,contact,faq,shipping,returns,privacy,terms}/page.tsx`, `app/journal/page.tsx`, `app/journal/[slug]/page.tsx`, `content/journal/*.ts`, `content/faq.ts`
- Test: `tests/journal.test.ts`

`/kashmir` follows the brief's structure: "From a Valley Like No Other" hero, then The Land, The Orchards, The Craft, The People, The Products — large images, editorial typography, no product cards until the closing section.

Five journal articles, written factually with no invented statistics or sources: "Why Kashmiri Walnuts Taste Different", "A Beginner's Guide to Kashmiri Saffron", "How Kahwa Became Part of Kashmiri Life", "From Orchard to Table", "Reading Saffron Quality". Each carries image, category, title, description and computed read time.

Policy pages are drafted as reasonable defaults and carry a comment marking them as requiring legal review before launch.

- [x] **Step 1: Write the failing test** — five articles, unique slugs, every article has an image and a read time above zero, FAQ has at least eight entries across at least three groups.

- [x] **Step 2: Implement, verify green, commit**

```bash
npx vitest run && git add -A && git commit -m "feat: Kashmir editorial, journal, About, Sourcing and policy pages"
```

Notes from the build:

- **"The People" on /kashmir carries no photograph and names nobody.** No grower names,
  portraits or family histories were supplied, so the section says that plainly instead of
  inventing a farmer. It is the one chapter with no image, deliberately.
- Two tests enforce the honesty rules mechanically rather than by good intentions: the
  journal may contain no percentage, no "N times more" claim and no three-digit figure;
  the FAQ may name no delivery window and no rupee amount, because rates live on
  /shipping and an FAQ that repeats them is the copy nobody updates.
- Articles have no photography of their own and borrow a frame from the product shoot by
  slug (`lib/journal.ts`), so alt text stays accurate and the image manifest stays the one
  source of every picture on the site.
- `PageHero` anchors its image to the **top** of the frame. Every shot puts the pack in
  the middle with the landscape above it, so a centred crop of a wide, short hero landed
  on the label and read as brown mush.
- Policy pages carry a visible "Draft policy" notice, not just a code comment. A visitor
  reading a returns policy deserves to know it is provisional. Delete `provisional` after
  legal review.
- **`IS_DEMO_BUSINESS_DETAILS` was declared in task 4 and never used**, so the footer had
  been printing `hello@aljooz.example` and `+91 00000 00000` on every page. Both are now
  behind the flag, along with the social links, which pointed at bare instagram.com and
  facebook.com.
- **Contact details recovered from the packaging.** The back label in
  `KASHMIRI SAFFRON/SAVE_20260118_101118.jpg` photographs clearly enough to read
  `aljoozkashmir@gmail.com` and `www.aljooz.com`. Both are recorded in
  `content/business.ts` as `readOffPackaging` and **published nowhere** pending
  confirmation. The two cell numbers are still not legible enough to use.

---

### Task 17: SEO and structured data

**Files:**
- Create: `lib/seo/{metadata.ts,schema.ts}`, `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx`
- Modify: every `page.tsx` to export `metadata` or `generateMetadata`
- Test: `tests/schema.test.ts`

**Interfaces:**
- Produces: `buildMetadata(opts): Metadata`, `productSchema(product)`, `organizationSchema()`, `breadcrumbSchema(trail)`, `articleSchema(article)`, `faqSchema(entries)`

- [ ] **Step 1: Write the failing test**

```ts
// tests/schema.test.ts — asserts productSchema emits @type Product with
// an Offer priced in INR, and that it contains NO aggregateRating key
// while content/reviews.ts is empty.
```

- [ ] **Step 2: Implement, verify green, commit**

```bash
npx vitest run && git add -A && git commit -m "feat: metadata, JSON-LD structured data, sitemap and robots"
```

---

### Task 18: Accessibility, error and loading states

**Files:**
- Create: `app/not-found.tsx`, `app/error.tsx`, `app/loading.tsx`, `app/shop/loading.tsx`, `app/product/[slug]/loading.tsx`
- Modify: components needing focus, ARIA or contrast fixes
- Test: `tests/a11y.test.tsx`

- [ ] **Step 1: Add `axe-core` + `vitest-axe` and write violation tests for the homepage, product page, cart drawer and checkout form**
- [ ] **Step 2: Fix every violation. Verify keyboard-only paths: skip link, nav, filter sheet, gallery, drawer focus trap and restore, checkout errors announced via `aria-live`**
- [ ] **Step 3: Add skeleton loading states and polished 404/500 pages**
- [ ] **Step 4: Verify green and commit**

```bash
npx vitest run && git add -A && git commit -m "fix: accessibility violations, skeletons and error states"
```

---

### Task 19: Performance pass

**Files:** `next.config.ts`, image usage across components

- [ ] **Step 1: `npx next build` and record the per-route First Load JS**
- [ ] **Step 2: Confirm only cart, search, filters, gallery and checkout ship client JS. Convert anything else to a server component**
- [ ] **Step 3: Confirm exactly one `priority` image per page and that every other image is lazy**
- [ ] **Step 4: Run Lighthouse against the production build; record the four scores in the README**
- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "perf: trim client bundles and tune image loading"
```

---

### Task 20: E2E, docs and final review

**Files:**
- Create: `e2e/shop.spec.ts`, `playwright.config.ts`; finalise `README.md`, `.env.example`

- [ ] **Step 1: Playwright smoke path — home → shop → filter → product → select variant → add to cart → cart → checkout → demo confirmation**
- [ ] **Step 2: README — install, dev, image pipeline, build, deploy, every env var, and the "Required before real launch" list from the spec §15**
- [ ] **Step 3: Run everything: `npm run lint && npx vitest run && node scripts/check-price-literals.mjs && npx next build && npx playwright test`**
- [ ] **Step 4: Walk the site as a customer at 390px and 1440px. Check for horizontal overflow, console errors, hydration warnings, broken images and broken links**
- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "test: end-to-end smoke path and launch documentation"
```

---

## Self-Review

**Spec coverage:** §2 brand → Tasks 1, 8. §3 catalogue and gaps → Tasks 4, 5. §4 architecture → Tasks 1, 2, 3, 6, 7, 14, 15. §5 IA → Tasks 9, 12, 16. §6 design system → Tasks 1, 8. §7 trust guardrails → Tasks 4, 5, 11, 13, 17. §8 reviews → Tasks 10, 13, 17. §9 SEO → Task 17. §10 accessibility → Task 18. §11 performance → Tasks 2, 19. §12 testing → every task, plus Task 20. §13 build sequence → Task order. §15 launch requirements → Task 20 README.

**Placeholders:** none — every code step carries real code or an exact, testable description.

**Type consistency:** `lineKey`, `cartReducer`, `computeTotals`, `CartLine`, `CartLineView`, `CartTotals`, `FilterState`, `applyFilters`, `PaymentProvider`, `repo` are defined once in Tasks 3, 6, 7, 12, 14 and referenced with identical names thereafter. `isDemoPricing` is the variant field; `IS_DEMO_PRICING` is the module flag — deliberately distinct.
