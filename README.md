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
- **Seven products have no AL-JOOZ photography** — Rose Water (whose folder duplicates the
  Saffron Face Wash shots) and the six the 2026-08-27 price list added. Each shows a
  freely-licensed photograph of the ingredient from `assets/stock/<slug>.jpg`, which **is**
  committed: it is ~3 MB, and the build must not depend on refetching it. The pipeline runs
  those through the same derivative ladder, and `content/image-credits.ts` records the
  author, licence and source of each. Drop real photography into the source folder, map it
  in `scripts/prepare-images.mjs`, delete the stock file and its credit row, and the product
  switches over — real photography always wins over a stock file of the same slug.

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
| `IS_DEMO_BUSINESS_DETAILS` | `content/business.ts` | **Now `false`** — AL-JOOZ confirmed the email, phone (also WhatsApp), PIN code and Instagram profile on 2026-09-02. Contact details publish in the footer, on `/contact` and in `Organization` structured data. Anything still unconfirmed — GSTIN, Facebook, YouTube — is an empty string, and every render filters empties. |

`IS_DEMO_STORE` in `lib/seo/site.ts` is the OR of the two, and both are now false. It no
longer decides indexing:

| Flag | File | While true |
| --- | --- | --- |
| `IS_PRELAUNCH` | `lib/seo/site.ts` | **`robots.txt` is a blanket `Disallow: /` and every page carries `noindex`.** Still `true`. |

`IS_INDEXABLE` is `!IS_DEMO_STORE && !IS_PRELAUNCH`, and `app/robots.ts` and
`buildMetadata` both read it. The split exists because the content became real before the
checkout did: no payment provider is connected, so `getPaymentProvider()` still answers
with the demo one, and a search result leading to a checkout that cannot charge anyone is
a worse outcome than a site that is briefly invisible. **Clear `IS_PRELAUNCH` once Razorpay
is live and one real test transaction has gone through** — nothing else needs changing.

The announcement bar carries the two terms that decide whether a cart can be checked out at
all — the order minimum and the delivery charge — then whatever is not yet real: the
demo-store line while `IS_DEMO_STORE` is true, otherwise "Opening soon — orders cannot be
paid for yet" while `IS_PRELAUNCH` is.

### Honesty guardrails, enforced by tests

The brand's whole proposition is authenticity, so a fabricated price, review or
certification is a worse failure here than an obvious placeholder. Four rules are enforced
mechanically, not by convention:

0. **No photograph passes for a pack shot it isn't.** Seven products have no AL-JOOZ
   photography and stand in with a freely-licensed photograph of the ingredient. Each is
   flagged `isStock`, captioned on the product page, labelled "Ingredient photo" on the
   card, described as such in its alt text, withheld from `Product` structured data and
   credited on `/credits` (`tests/image-credits.test.ts`).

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

axe reports **zero violations across 17 pages at two viewports**, and 16 keyboard-only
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
- [x] **Black Forest Honey 1 kg price** — resolved 2026-09-02 by withdrawing the SKU. AL-JOOZ
      sells the 500 g jar only, so no price is provisional any more.
- [~] **Photography for seven products.** Rose Water (its folder duplicates another
      product's), plus the six the price list added: Acacia Honey, Saffron Honey, Kahwa Sugar
      Free, Kashmiri Whole Chilli, Kashmiri Chilli Powder and Kashmiri Rajma. All seven now
      show a credited stock photograph of the ingredient rather than a placeholder card —
      **real AL-JOOZ photography is still wanted**, and replaces a stock image the moment the
      source folder gains one.
- [x] **Approved copy for eight products** — AL-JOOZ approved all of it on 2026-09-02. No
      product carries `copyNeedsApproval` any more.
- [ ] **Confirm Saffron Honey is sold by volume.** The supplied list gives it as 500 ml where
      every other honey is by weight. Recorded verbatim; change the unit if it was a slip.
- [~] **Real business contact details** — confirmed and published 2026-09-02:
      `aljoozkashmir@gmail.com`, +91 95961 92989 (also WhatsApp), Briar Gund, Chadoora,
      Budgam 191113, and the Instagram profile. **Still missing: GSTIN**, and
      `business.hours` on `/contact` is a default nobody has confirmed. Note the phone
      numbers printed on the packaging did *not* scan correctly — do not trust that label.
- [ ] **Razorpay credentials**, then a real test transaction. Note the integration is
      **only half-built**: `lib/payments/razorpay.ts` creates an order server-side, but there
      is no browser half — no `checkout.razorpay.com` modal, no signature verification, no
      webhook — so with keys alone a customer still would not be charged.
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
