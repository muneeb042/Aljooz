# AL-JOOZ storefront

A production e-commerce storefront for **AL-JOOZ**, a Kashmir-origin premium foods and
wellness brand — eighteen real products with browsing, filtering, search, cart, checkout,
editorial pages, structured data and an accessibility budget that is enforced in CI-able
scripts rather than assumed.

> **This store is currently in demo mode.** Every price is a placeholder, no payment is
> taken, and the site refuses to be indexed by search engines until that changes. See
> [Demo mode](#demo-mode) and [Required before real launch](#required-before-real-launch).

---

## Quick start

Requires **Node 20 or newer** (developed on 23) and the source photography folder
described under [Image pipeline](#image-pipeline).

```bash
npm install
npm run dev            # http://localhost:3000
```

To run what production actually serves:

```bash
npm run build
npm start              # or ./serve.sh 3040 — see Local servers below
```

---

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Next dev server. |
| `npm run build` | Generates images if the manifest is missing, then builds. |
| `npm start` | Serves the production build. |
| `npm run verify` | **The gate.** Typecheck, lint, unit tests and the price-literal guard. |
| `npm test` | Vitest once. `npm run test:watch` to iterate. |
| `npm run test:e2e` | Playwright, desktop and mobile, against a production build. |
| `npm run images` | Rebuilds every image derivative from the source folder. |
| `npm run check:prices` | Fails if a price or size literal exists outside `content/pricing.ts`. |
| `npm run check:a11y` | axe over 15 real pages at two viewports. **Needs a running server.** |
| `npm run check:keyboard` | 16 keyboard-only checks. **Needs a running server.** |
| `npm run check:perf` | Per-route JavaScript, CSS and image weight. **Needs a running server.** |

The three `check:` scripts that need a server are not in `verify` for that reason. Start
one first:

```bash
./serve.sh 3040 && npm run check:a11y && npm run check:keyboard && npm run check:perf
```

### Local servers

Use **`./serve.sh [port]`**, not `npx next start` directly. A stale server keeps the port
and quietly serves a half-replaced build while `next build` swaps `.next` underneath it —
the symptom is a 500 and a screenshot of the wrong page. `serve.sh` finds the holder via
`netstat` and kills it first (`pkill` does not work here on Windows).

`./shot.mjs` takes annotated screenshots and reports horizontal overflow, broken images,
`h1` count and console errors. Set `SHOT_URL`, `SHOT_NAME`, `SHOT_OUT`,
`SHOT_VIEWPORT=desktop|mobile`, `SHOT_FULL=1`.

---

## Environment

Copy `.env.example` to `.env.local`. Every variable is optional in development; the store
degrades to a documented, visible fallback rather than crashing.

| Variable | Required for launch | Effect when unset |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | **Yes** | Canonical URLs, the sitemap and structured data all resolve against `http://localhost:3000`, which is wrong in production. |
| `RAZORPAY_KEY_ID` | **Yes** | Checkout runs in demo mode: order ids are prefixed `demo_` and an unmissable notice says no payment will be taken. |
| `RAZORPAY_KEY_SECRET` | **Yes** | As above. Both must be set together. |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Yes, with the above | The browser-side key for the Razorpay checkout widget. |
| `NEWSLETTER_ENDPOINT` | No | The subscribe form accepts an address and posts nowhere. |

`lib/payments/razorpay.ts` is written to Razorpay's documented REST contract but **has
never run against the live API**. Treat the first real transaction as a test.

---

## Image pipeline

Product photography is **not** committed as source. `scripts/prepare-images.mjs` reads the
read-only asset folder — `E:\Aljooz\Website` by default, override with `ALJOOZ_SOURCE_DIR`
— and writes into the repo:

- responsive **AVIF + WebP** derivatives at 320/480/768/1024/1440 px,
- a base64 blur placeholder per frame,
- a square **`og-<index>.jpg`** per frame for the social cards,
- `content/image-manifest.json`, which the catalogue consumes.

```bash
npm run images          # rebuild everything
npm run build           # regenerates only if the manifest is missing
```

The 112 MB of source PNGs are never committed or served. The derivatives are committed,
so a clone builds without the source folder.

Two things to know about the photography, because they shape the layout:

- **Every source shot is portrait and about 1024 px wide.** A full-bleed hero upscales
  badly and crops into the pack label. The homepage hero is a split composition — type on
  an ink panel, photograph beside it at native aspect — and the social cards are split for
  the same reason. Give these images their own column rather than stretching them.
- **Rose Water has no real photography.** Its folder duplicates the Saffron Face Wash
  shots, so the product renders a visibly typographic placeholder.

---

## Architecture

Next.js 16 App Router, React 19, TypeScript strict, Tailwind v4. No component, animation,
state or search library — deliberately.

```
app/          routes, metadata, sitemap, robots, OG image routes
components/   presentation, grouped by area
content/      the catalogue, pricing, categories, journal, FAQ, business details
lib/          commerce repository, cart, search, checkout, payments, SEO
e2e/          Playwright smoke path
tests/        Vitest unit and component tests
scripts/      build-time image pipeline and the price-literal guard
```

Things worth knowing before changing them:

- **All product data flows through `CommerceRepository`** (`lib/commerce/repository.ts`).
  The local adapter reads static content; a Shopify or Medusa adapter can satisfy the same
  interface without touching a single page or component.
- **The checkout never sends an amount.** The browser posts product ids, variant ids and
  quantities; `app/api/checkout/route.ts` reprices from the catalogue through
  `lib/cart/resolve.ts`. A tampered total buys nothing. Keep it that way.
- **There is no order database.** The confirmation page reads the placed order from
  `sessionStorage`, so a fresh tab honestly says it cannot find the order.
- **Filter state lives entirely in the query string.** The server page parses it and
  passes results down as `children`, so the catalogue never enters the client bundle.
  `/shop` and `/shop/[category]` therefore render on demand rather than statically.
- **Search ranks a static index with the same code the server ranks the catalogue with**
  (`/search-index.json`). A test asserts the two orders match.
- **Prices and sizes exist in exactly one file**, `content/pricing.ts`.
  `npm run check:prices` fails the build if a literal appears anywhere else.

---

## Demo mode

Two flags in `content/` describe what is still a placeholder, and the site reacts to both:

| Flag | File | While true |
| --- | --- | --- |
| `IS_DEMO_PRICING` | `content/pricing.ts` | **Now `false`** — the real price list landed 2026-08-27. Set it back to `true` only if the catalogue ever returns to placeholder prices wholesale. A single unconfirmed price does not need it: mark that variant `priceNeedsApproval` instead, and it flags itself. |
| `IS_DEMO_BUSINESS_DETAILS` | `content/business.ts` | No contact detail is published anywhere, including in structured data. Still `true`. |

`IS_DEMO_STORE` in `lib/seo/site.ts` is the OR of the two, and while it is true
**`robots.txt` is a blanket `Disallow: /` and every page carries `noindex`.** The
announcement bar warns a human; a crawler does not read it, and a store with invented
contact details reaching a Google result is a far worse outcome than a site that is
briefly invisible. Confirm the business details, clear that flag, and indexing turns on
with no code change.

The announcement bar itself is no longer a demo notice. It now carries the two terms that
decide whether a cart can be checked out at all — the order minimum and the delivery
charge — and appends the demo-store line only while `IS_DEMO_STORE` is true.

### Honesty guardrails, enforced by tests

The brand's whole proposition is authenticity, so a fabricated price, review or
certification is a worse failure here than an obvious placeholder. Four rules are enforced
mechanically, not by convention:

1. **No ratings until there are reviews.** `content/reviews.ts` ships empty; the review UI
   and the `Product` structured data both handle a zero-review catalogue and emit no
   `aggregateRating` (`tests/schema.test.ts`).
2. **No unverified claim in structured data.** AL-JOOZ's own copy says "organic",
   "lab tested" and "non-GMO" on some packs. Those stay in the prose where the brand wrote
   them and out of the rich result, where they read as machine-verifiable fact. Only four
   site-level claims are permitted: *Product of Kashmir, India · Hygienically Packed ·
   Secure Packaging · Pan-India Delivery*.
3. **No invented figures in the journal**, and no delivery window or rupee amount in the
   FAQ (`tests/journal.test.ts`).
4. **The palette meets WCAG AA**, asserted against the tokens themselves
   (`tests/metadata.test.ts`), so a colour edit fails `npm run verify` rather than waiting
   for a browser pass.

---

## Accessibility

axe reports **zero violations across 15 pages at two viewports**, and 16 keyboard-only
checks pass — skip link, primary nav, product gallery, cart drawer focus trap and restore,
mobile filter sheet, and checkout error announcement.

```bash
./serve.sh 3040
npm run check:a11y
npm run check:keyboard
```

`tests/a11y.test.tsx` runs axe in jsdom over the components. Contrast and anything needing
a box are switched off there — jsdom computes no layout — and checked by `check:a11y`
instead.

One palette rule the code depends on: **`--color-gold` never carries text on cream.** It
is 2.77:1 there and fails AA at every size, so it is restricted to hairlines, borders,
tints and marks. `--color-gold-ink` (4.98:1) carries gold text on light grounds and
`--color-gold-light` (10.1:1) carries it on ink.

---

## Performance

Lighthouse, mobile preset, against the production build:

| Route | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| `/` | 85 | 100 | 100 | 69 |
| `/product/[slug]` | 97 | 100 | 100 | 69 |
| `/shop` | 87 | 100 | 100 | 66 |

CLS is 0 on all three.

**The SEO score is entirely the deliberate `noindex`** — "Page is blocked from indexing"
is the single failing audit on every page, and it clears the moment the demo flags do.
Expect roughly 100 at launch.

The homepage's remaining LCP cost is 240 kB of photography contending on Lighthouse's
simulated slow 4G; observed, the hero image downloads in about 320 ms. Reducing it further
would mean reducing the photography the brand is built on.

Every route pays a ~152 kB JavaScript baseline for React, the router and the cart.
`/checkout` is the heaviest at 168 kB — the extra is the validation schema, built on
`zod/mini` for that reason. Only the cart, search, filters, gallery, checkout and the
interactive layout pieces ship client JavaScript; everything else is a server component.

---

## Testing

```bash
npm run verify          # typecheck + lint + 347 unit tests + price guard
npm run test:e2e        # 16 Playwright tests, desktop and mobile
```

`npm run test:e2e` builds and starts its own server on port 3050. To run against a server
you already have, set `E2E_BASE_URL`.

The e2e suite walks the real purchase path — home → shop → category → product → size →
add to cart → cart → checkout → demo confirmation — plus checkout validation, search
ranking, cart persistence across a reload, the 404, and the demo banner.

---

## Deploying

The site builds to a standard Next.js production output and runs anywhere Next 16 runs;
Vercel needs no configuration beyond the environment variables above.

Before the first deploy:

1. Set `NEXT_PUBLIC_SITE_URL` to the real origin. Canonicals, the sitemap, structured data
   and the social cards all resolve against it.
2. Decide whether the store is still in demo mode. If it is, the `noindex` and the banner
   are correct and should stay.
3. `npm run build` needs either the source photography folder or the committed
   `content/image-manifest.json` (which is present, so a clean clone builds).

---

## Required before real launch

From the design spec, §15 — none of these are code problems, and each has a visible
placeholder in the meantime:

- [x] **Real price list** — supplied 2026-08-27 and now in `content/pricing.ts`;
      `IS_DEMO_PRICING = false`. One figure is still outstanding, below.
- [ ] **Black Forest Honey 1 kg price.** The supplied list priced the 500 g only. The 1 kg
      carries a provisional ₹999 / ₹1,299 marked `priceNeedsApproval` in `content/pricing.ts`,
      which makes its variant report `isDemoPricing` and flags itself on the product page and
      in the cart. Confirm the figure and delete the flag.
- [ ] **Photography for seven products.** Rose Water (its folder duplicates another
      product's), plus the six the price list added with no photography supplied: Acacia
      Honey, Saffron Honey, Kahwa Sugar Free, Kashmiri Whole Chilli, Kashmiri Chilli Powder
      and Kashmiri Rajma. All seven render the typographic placeholder card; drop real photos
      into the source folder and re-run `npm run images`.
- [ ] **Approved copy for eight products** — the two Black Forest Honey SKUs and the six new
      ones, all drafted in the brand's voice and flagged `copyNeedsApproval: true` in
      `content/products.ts`. None of them asserts a certification.
- [ ] **Confirm Saffron Honey is sold by volume.** The supplied list gives it as 500 ml where
      every other honey is by weight. Recorded verbatim; change the unit if it was a slip.
- [ ] **Real business contact details** — address, PIN code, phone, GST, social handles —
      then `IS_DEMO_BUSINESS_DETAILS = false`. `content/business.ts` holds what was read off
      the saffron jar's back label, published nowhere, with a confidence note per field.
- [ ] **Razorpay live credentials**, then a real test transaction.
- [ ] **Legal review of the policy pages.** `/shipping`, `/returns`, `/privacy` and `/terms`
      are reasonable defaults carrying a visible "Draft policy" notice. Remove the
      `provisional` flag on `PolicyPage` once reviewed.

Also outstanding, and each a decision rather than a task:

- [x] **Real pack sizes per SKU** — every size now comes from the supplied price list.
- [x] **Order terms.** `MINIMUM_ORDER_VALUE` (₹2,000) and `DELIVERY_CHARGE` (₹99) in
      `content/pricing.ts`. Delivery is flat on every order and there is no free tier; carts
      below the minimum cannot check out, enforced in the cart, the drawer, the checkout page
      and again in `app/api/checkout/route.ts` so a stale tab or a hand-rolled POST cannot
      get past it.
- [ ] **A delivery-time schedule.** Still deliberately unstated — `/shipping` says times vary
      rather than printing a figure the brand cannot hold to.
- [ ] **Nutrition tables**, at least for the packs that print one — the kahwa tin does. The
      product page's Nutrition tab appears automatically once `nutrition` is populated.
- [ ] **Coupon codes, if any.** The cart state supports coupons but no UI was built: a box
      that can only answer "invalid code" is worse than no box.
- [ ] **Grower names and portraits, if the brand wants them.** The "The people" chapter on
      `/kashmir` says plainly that nobody will be introduced, because they would be
      invented. It is the one chapter with no photograph.
- [ ] **Accounts.** `/account` currently says there are none and that checkout is a guest
      checkout. Delete that page and the two nav links together if accounts are not coming.

---

## Licence

Private. All product photography and copy belong to AL-JOOZ.
