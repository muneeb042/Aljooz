# AL-JOOZ Storefront — Design Specification

- **Date:** 2026-08-22
- **Status:** Approved (design gate passed)
- **Repo root:** `E:\Aljooz\aljooz-store`
- **Asset source (read-only):** `E:\Aljooz\Website`

---

## 1. Purpose

Build a production-ready D2C e-commerce storefront for **AL-JOOZ**, a Kashmir-origin
premium products brand. The site must support discovery, browsing, product detail,
search, filtering, cart and checkout, plus editorial storytelling about Kashmir.

Every product fact on the site is grounded in the supplied data at
`E:\Aljooz\Website`. Where data is absent (prices, most sizes, two descriptions,
one product's photography), the gap is filled with explicitly-flagged demo content
confined to a single file, never with invented claims.

## 2. Brand (derived from supplied packaging photography)

The brand identity is not invented — it is read off the physical packaging:

- **Wordmark:** AL-JOOZ, gold serif, inside a black circular roundel
- **Tagline:** "Naturally Premium"
- **Roundel ring text:** "PURE · NATURAL · AUTHENTIC" / "From the Pristine Fields of Kashmir"
- **Pack palette:** near-black label, warm gold/brass foil, cream panels
- **Photography style:** dark, warm, low-key; styled on Kashmiri carpets, copper
  samovars, orchards, forest and river backdrops

The site adopts this rather than the generic palette proposed in the original brief:
cream page ground, black and gold as brand marks, photography carrying the colour.

## 3. Catalogue — 18 real products

| # | Product | Category | Group | Data notes |
|---|---------|----------|-------|-----------|
| 1 | Kashmiri Walnut Kernels | Dry Fruits | Kitchen | copy present, 2 photos |
| 2 | Kashmiri Mamra Badam | Dry Fruits | Kitchen | copy present, 4 photos (1 AI-generated, excluded) |
| 3 | Kashmiri Saffron (Kesar) | Saffron | Kitchen | copy present, 3 photos |
| 4 | Black Forest Honey 1 kg | Honey | Kitchen | **copy missing**, 3 photos |
| 5 | Black Forest Honey 500 g | Honey | Kitchen | **copy missing**, 2 photos |
| 6 | Kashmiri Shahi Kahwa | Tea & Kahwa | Kitchen | copy present, 4 photos |
| 7 | Hing (Asafoetida) | Spices | Kitchen | copy present, 3 photos |
| 8 | Masala Tikki | Spices | Kitchen | copy present, 3 photos |
| 9 | Gulkand | Traditional Foods | Kitchen | copy present, 3 photos |
| 10 | Almond Oil | Natural Oils | More from Kashmir | copy present, 3 photos |
| 11 | Apricot Oil (Kadwa) | Natural Oils | More from Kashmir | copy present, 3 photos |
| 12 | Walnut Oil | Natural Oils | More from Kashmir | copy present, 3 photos |
| 13 | Lavender Oil | Natural Oils | More from Kashmir | copy present, 3 photos |
| 14 | Pure Himalayan Shilajit | Wellness | More from Kashmir | copy present, 4 photos |
| 15 | Kashmiri Saffron Cream | Beauty & Care | More from Kashmir | copy present, 2 photos |
| 16 | Saffron Face Wash | Beauty & Care | More from Kashmir | copy present, 4 photos |
| 17 | Rose Water | Beauty & Care | More from Kashmir | copy present, **no valid photos** |
| 18 | Royal Sabaya | Fragrance | More from Kashmir | copy present, 3 photos |

No products are invented. No gift boxes are created.

### Known data gaps and their handling

| Gap | Handling |
|-----|----------|
| No prices anywhere in source data | Demo prices in `content/pricing.ts` only, every entry flagged, `IS_DEMO_PRICING` guard |
| No sizes except honey (1 kg / 500 g) and face wash (200 ml) | Demo variants in the same single file |
| Rose Water folder contains duplicated Saffron Face Wash photos | Typographic AL-JOOZ placeholder card, visibly a placeholder, drop-in replaceable |
| Both honey folders lack `Description.txt` | Copy drafted in the established brand voice, marked `needsApproval: true` |
| Mamra Badam folder contains one AI-generated image | Excluded from the gallery |
| Source copy asserts "Lab Tested", "Non-GMO", "organic" | Retained inside product prose as supplied; **never** promoted to trust badges, category claims, or structured data |
| No business contact details / social handles / GST | Placeholder constants in `content/business.ts`, listed in README as required-before-launch |

## 4. Architecture

### 4.1 Stack

Next.js 15 App Router, TypeScript (strict), React 19, Tailwind CSS v4,
`next/font` self-hosted, Vitest + React Testing Library, Playwright smoke test.

No component library, no animation library, no state-management library,
no search library. Rationale: the design must be distinctive, and the JS budget is
a first-class requirement on Indian mobile networks.

### 4.2 Commerce abstraction

The UI never imports product data directly.

```
lib/commerce/types.ts        Product, Variant, Category, Review, Order,
                             Cart, Coupon, Customer, Collection, ShippingZone
lib/commerce/repository.ts   interface CommerceRepository
lib/commerce/local/index.ts  v1 adapter backed by content/
```

Swapping to Shopify/Medusa/WooCommerce means adding a sibling adapter that satisfies
`CommerceRepository`. No page or component changes.

### 4.3 Content layer

```
content/products.ts       18 products: copy, origin, usage, storage, highlights, tags
content/pricing.ts        THE ONLY FILE CONTAINING NUMBERS — price + size variants
content/categories.ts     taxonomy + group assignment
content/reviews.ts        ships as an empty array
content/faq.ts            FAQ entries
content/business.ts       contact/social placeholders
content/journal/           editorial articles
```

### 4.4 State

- **Cart:** React context + `useReducer`; `localStorage` persistence with a schema
  version key; line identity is `productId + variantId`.
- No global store library.

### 4.5 Payments

`lib/payments/` exposes a provider interface. A Razorpay adapter is written against
it but activates only when `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` are present.
Absent keys mean **Demo mode**, which records an order and displays an unmistakable
demo notice. No simulated charging, no fake payment success screens presented as real.

### 4.6 Search

Build-time index over name, category, tags and keywords; shipped as a small static
JSON (~15 KB) and matched client-side. "walnut" must return Kashmiri Walnut Kernels
and Walnut Oil.

### 4.7 Images

`scripts/prepare-images.mjs` (sharp) reads `E:\Aljooz\Website`, writes AVIF + WebP at
five widths plus a base64 blur placeholder to `public/products/<slug>/`, and emits
`content/image-manifest.json`. Source PNGs (112 MB) are never committed or served.
Target shipped image weight: under 6 MB across the whole catalogue.

## 5. Information architecture

Primary nav: **Shop · Collections · Our Story · From Kashmir · Journal**.
Utility: Search, Account, Cart. Sticky header, subtle state change on scroll.

Routes: `/`, `/shop`, `/shop/[category]`, `/product/[slug]`, `/search`, `/cart`,
`/checkout`, `/about`, `/kashmir`, `/sourcing`, `/journal`, `/journal/[slug]`,
`/contact`, `/faq`, `/shipping`, `/returns`, `/privacy`, `/terms`.

`/shop` leads with Kitchen categories (Dry Fruits, Saffron, Honey, Tea & Kahwa,
Spices, Traditional Foods); a secondary band titled **"More from Kashmir"** carries
Natural Oils, Wellness, Beauty & Care and Fragrance.

Mobile: sticky bottom bar (Home, Shop, Search, Cart, Account), bottom-sheet
filters, swipeable gallery, cart drawer.

## 6. Design system

| Token | Value | Role |
|-------|-------|------|
| `--ink` | `#12100E` | AL-JOOZ black — scrolled header, footer, overlays |
| `--gold` | `#C08A2E` deep / `#E3B75A` light | Hairlines, roundel, small accents only |
| `--paper` | `#F7F4EE` | Page ground |
| `--chinar` | `#3E4A3A` | Deep green, sparing (in-stock, secondary actions) |
| `--text` | `#171717` | Body |
| `--muted` | `#5C554C` | Secondary text |

Typography: **Cormorant Garamond** (display/editorial) + **Inter** (UI/body), two
weights each, self-hosted and subset.

Contrast rule: gold never carries body text on cream — it fails WCAG AA at small
sizes. Gold is restricted to rules, marks and large display accents.

Motion: fade-in, small slide-up, image zoom on hover, drawer slide. All gated behind
`prefers-reduced-motion`.

## 7. Trust and honesty guardrails

Site-level trust indicators are limited to what the packaging verifiably states or
what the business demonstrably does:

- Product of Kashmir, India
- Hygienically Packed
- Secure Packaging
- Pan-India Delivery

Explicitly excluded: organic certification, GI tag, lab reports, awards, farmer
partnership claims, customer counts, and any rating average until real reviews exist.
`schema.org` output omits `aggregateRating` entirely while `content/reviews.ts` is empty.

## 8. Reviews

Full review UI is built — rating display, review list, distribution, empty state —
and ships with zero seeded reviews and an honest "No reviews yet" state. Product
cards show no star rating until real reviews exist.

## 9. SEO

Per-page title, description, canonical, Open Graph and Twitter metadata.
Structured data: `Organization`, `Product`, `Offer`, `BreadcrumbList`, `Article`,
`FAQPage`. Generated `robots.txt` and `sitemap.xml`. Slug URLs
(`/product/kashmiri-walnut-kernels`).

## 10. Accessibility

WCAG 2.2 AA target: semantic landmarks, single `h1` per page, visible focus rings,
labelled inputs with inline error association, focus trap and restore in drawers and
modals, live-region cart announcements, alt text describing each product photo,
44 px minimum touch targets.

## 11. Performance targets

Lighthouse: Performance 90+, Accessibility 95+, Best Practices 95+, SEO 95+.
Static generation for all catalogue and editorial routes. Client JS confined to cart,
search, filters, gallery and checkout form. No third-party scripts in v1.

## 12. Testing

Unit and component (Vitest + RTL): cart add/update/remove/variant handling and totals;
price formatting; search matching; filter and sort; checkout field validation;
product card and product page rendering; empty states.
E2E (Playwright): shop, product, add to cart, cart, checkout demo-mode smoke path.

## 13. Build sequence

1. Foundation: scaffold, TypeScript, Tailwind, fonts, tokens, lint, test harness
2. Image pipeline + manifest
3. Data layer: types, repository, content files
4. Design system primitives
5. Layout: header, mobile nav, footer, cart drawer shell
6. Homepage — **review checkpoint with the user before proceeding**
7. Shop + category pages + filters + sort
8. Product detail page + gallery + tabs + trust + reviews
9. Cart + checkout (demo mode)
10. Search
11. Editorial: About, Kashmir, Sourcing, Journal + articles
12. Support and legal pages
13. SEO + structured data + sitemap/robots
14. Accessibility pass
15. Performance pass
16. Tests + final quality review

## 14. Out of scope for v1

User accounts and auth, order tracking, subscriptions, loyalty, wholesale portal,
i18n (Hindi/Kashmiri), international shipping, live payment processing. The data
model and route structure leave room for each; none are implemented.

## 15. Required before real launch

- Real price list replacing `content/pricing.ts`
- Rose Water product photography
- Approved copy for both honey SKUs
- Real business contact details, address, GST, social handles
- Razorpay live credentials
- Legal review of the policy pages (drafted as reasonable defaults, not legal advice)
