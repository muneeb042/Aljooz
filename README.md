# AL-JOOZ storefront

The online shop for **AL-JOOZ**, foods and oils from Kashmir: 23 products with browsing,
filtering, search, cart, checkout, short guides and structured data.

> **The shop is not taking orders yet.** Prices are real, but no payment is taken, no order
> is sent, and search engines are asked to stay away until that changes. See
> [Demo mode](#demo-mode) and [Required before real launch](#required-before-real-launch).

---

## Quick start

Requires **Node 20 or newer**.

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
| `npm run images` | Rebuilds the served photographs from `assets/`. |
| `npm run check:prices` | Fails if a price or size literal exists outside `content/pricing.ts`. |
| `npm run check:a11y` | axe over 16 real pages at two viewports. **Needs a running server.** |
| `npm run check:keyboard` | 16 keyboard-only checks. **Needs a running server.** |
| `npm run check:perf` | Per-route JavaScript, CSS and image weight. **Needs a running server.** |

The browser checks use Playwright's Chromium (`npx playwright install chromium`), or the one
`CHROMIUM_PATH` points at. The three `check:` scripts that need a server are not in `verify` for that reason. Start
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
| `NEXT_PUBLIC_SITE_URL` | **Yes** | On Vercel, the project's own production address is used. Anywhere else, canonical URLs, the sitemap and structured data point at `http://localhost:3000`, which is wrong. |
| `RAZORPAY_KEY_ID` | **Yes** | Checkout runs in demo mode: order ids are prefixed `demo_` and an unmissable notice says no payment will be taken. |
| `RAZORPAY_KEY_SECRET` | **Yes** | As above. With both set on the public site before `PAYMENTS_MODE` is `live`, checkout **closes**. A trial copy takes test keys only. |
| `RAZORPAY_WEBHOOK_SECRET` | **Yes** | Razorpay's messages are refused. A payment is then noticed only when the customer's browser reports it or someone opens the orders page. |
| `DATABASE_URL` | **Yes** | Orders are not saved and `/orders` answers 404. Run `db/schema.sql` on a new database first. |
| `PAYMENTS_MODE` | **Yes** | The switch for the store. `live` opens the public store for real payments, once every setting marked for launch is there; remove it and deploy again to close it. `test` saves orders without real money, for a trial copy with its own database, and is ignored on the public store: when `VERCEL_ENV` is `production` or `NEXT_PUBLIC_SITE_URL` is aljooz.com. |
| `ORDER_ADMIN_EMAILS` | **Yes** | Nobody can sign in to `/orders`. Comma-separated. Keep it out of this public repository. |
| `ORDER_NOTIFY_EMAILS` | No | New-order emails go to `ORDER_ADMIN_EMAILS`. |
| `RESEND_API_KEY` | **Yes** | Order emails wait in the database, and sign-in codes cannot be sent. A trial copy shows the code on the page. |
| `ORDER_EMAIL_FROM` | No | Emails come from `orders@aljooz.com`, which must be verified in Resend. |
| `NEWSLETTER_ENDPOINT` | No | The sign-up form is hidden. Read at build time, so deploy again after setting it. |

The Razorpay part has taken test payments on a trial copy. Its webhook has only been tested
against a stand-in, because a trial copy sits behind Vercel's login.

---

## Saved orders

| Where | What |
| --- | --- |
| `db/schema.sql` | The tables. Safe to run again. |
| `lib/orders/store.ts` | Every change to an order or its stock. Each is safe to repeat. |
| `lib/payments/sync.ts` | What Razorpay says, written to the order. The webhook, the customer's browser and a look-up all end here. |
| `app/api/razorpay/webhook/` | Where Razorpay sends its messages. Subscribe it to `payment.captured`, `payment.failed`, `payment.authorized` and `refund.processed`. |
| `lib/email/` | The four order emails, and the list they are sent from. |
| `app/orders/` | The seller's page, opened with a code sent by email. |
| `app/checkout/order/[token]/` | The customer's order. On a trial copy without Razorpay test keys it has buttons that stand in for Razorpay. |

An unpaid order holds its packs for 30 minutes. The product pages still read the counts in
`content/pricing.ts`; checkout is what checks the counted stock.

The order tests run on an in-process Postgres. Set `TEST_DATABASE_URL` to an **empty,
throwaway** database to run them on a real server, one file at a time: they wipe its tables.

---

## Image pipeline

Three committed folders:

| Folder | What it holds |
| --- | --- |
| `assets/originals/<slug>/` | The photographs as supplied. Nothing reads it; it is there so any edit can be undone. |
| `assets/studio/<slug>/<n>.webp` | Each pack cut out of its original on a transparent 4:5 frame, with a soft shadow. The page supplies the colour behind it. The pack itself is not recoloured. |
| `assets/stock/<slug>` | Freely licensed ingredient photographs for the seven products with no pack photograph, credited in `content/image-credits.ts`. |

`npm run images` turns them into one WebP per photograph in `public/products`, named by a hash
of its content, plus a JPEG for social cards and `content/image-manifest.json`. Next.js makes
the sizes and the AVIF versions on request.

To give a product new photographs, put transparent 4:5 WebP files in `assets/studio/<slug>/`, one line for each
in that product's `imageAlts`, delete its stock file and credit if it had one, and run
`npm run images`.

---

## Architecture

Next.js 16 App Router, React 19, TypeScript strict, Tailwind v4. No component, animation,
state or search library — deliberately.

```
app/          routes, metadata, sitemap, robots, OG image routes
components/   presentation, grouped by area
content/      the catalogue, pricing, categories, guides, FAQ, business details
lib/          commerce repository, cart, search, checkout, payments, SEO
e2e/          Playwright buying path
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
- **A demo order is saved nowhere.** Its confirmation page reads `sessionStorage`, so a fresh tab
  honestly says it cannot find the order. Real and trial orders are in the database.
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
| `IS_PRELAUNCH` | `lib/seo/site.ts` | **`robots.txt` is a blanket `Disallow: /` and every page carries `noindex`.** Follows the checkout: `true` until it takes real money. |

`IS_INDEXABLE` is `!IS_DEMO_STORE && !IS_PRELAUNCH`, and `app/robots.ts` and
`buildMetadata` both read it. A search result leading to a checkout that cannot charge anyone is
worse than a site that is briefly invisible. **Set `PAYMENTS_MODE=live` only after everything
under [Required before real launch](#required-before-real-launch) is done.**

The announcement bar carries the two terms that decide whether a cart can be checked out at
all — the order minimum and the delivery charge — then whatever is not yet real: the
demo-store line while `IS_DEMO_STORE` is true, otherwise "Opening soon: orders cannot be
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
2. **No unverified claim.** Some labels say "organic", "lab tested" or make health claims. The
   site repeats none of them, in its copy or its structured data.
3. **No invented figures in the guides**, and no delivery window or rupee amount in the
   FAQ (`tests/journal.test.ts`).
4. **The palette meets WCAG AA**, asserted against the tokens themselves
   (`tests/metadata.test.ts`), so a colour edit fails `npm run verify` rather than waiting
   for a browser pass.

---

## Accessibility

axe reports **zero violations across 16 pages at two viewports**, and 16 keyboard-only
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

One palette rule: **the six category colours are grounds, never text**. Berry (`--color-ink`) is the
only text colour on them; links on white use `--color-accent`. `content/tones.ts` says which
category stands on which colour.

---

## Performance

`npm run check:perf` reports what each page sends. The baseline is about 155 kB of JavaScript for
React, the router and the cart; `/checkout` is the heaviest at about 177 kB. Only one image per
page loads with priority.

---

## Testing

```bash
npm run verify          # typecheck + lint + unit tests + price guard
npm run test:e2e        # Playwright, desktop and mobile
```

`npm run test:e2e` builds and starts its own server on port 3050. To run against a server
you already have, set `E2E_BASE_URL`.

The e2e suite walks the real purchase path — home → shop → category → product → size →
add to cart → cart → checkout → demo confirmation — plus checkout validation, search
ranking, cart persistence across a reload, the 404, and the demo banner.

---

## Deploying

A standard Next.js server build that runs on any host with Node 20 or newer. Orders are in
Postgres and email goes through Resend, so neither moves with the site. A clean clone builds as it is.

| Host | Needs |
| --- | --- |
| Netlify | Connect the repository. `netlify.toml` holds the build settings. |
| A Node host or server | `npm ci`, `npm run build`, `npm start`. `PORT` is respected. |
| Vercel | `vercel.json` holds the build settings. |

### Moving to another host

1. Add every setting marked for launch under [Environment](#environment), for the build **and** the
   running site. `NEXT_PUBLIC_SITE_URL` is `https://aljooz.com`. Leave `PAYMENTS_MODE` out.
2. Deploy, and check `/shop`, `/checkout` (it says ordering is not open yet) and a sign-in on
   `/orders` at the host's own address.
3. Point the domain's DNS records at the new host and wait for its certificate. The Razorpay webhook
   and the Resend domain stay as they are, because the address does not change. Keep Resend's DNS records.
4. Set `PAYMENTS_MODE=live` and deploy again to open the store. It is read during the build. Then
   place one small real order, refund it, and see both on `/orders`.

---

## Required before real launch

From the design spec, §15 — none of these are code problems, and each has a visible
placeholder in the meantime:

- [x] **Real price list** — supplied 2026-08-27 and now in `content/pricing.ts`;
      `IS_DEMO_PRICING = false`. One figure is still outstanding, below.
- [x] **Black Forest Honey 1 kg price** — resolved 2026-09-02 by withdrawing the SKU. AL-JOOZ
      sells the 500 g jar only, so no price is provisional any more.
- [ ] **Photography for seven products:** Rose Water, Acacia Honey, Saffron Honey, Kahwa Sugar
      Free, Kashmiri Whole Chilli, Kashmiri Chilli Powder and Kashmiri Rajma. All seven now
      show a credited stock photograph of the ingredient rather than a placeholder card —
      **real AL-JOOZ photography is still wanted**, and see [Image pipeline](#image-pipeline).
- [x] **Approved copy for eight products** — AL-JOOZ approved all of it on 2026-09-02. No
      product carries `copyNeedsApproval` any more.
- [ ] **Confirm Saffron Honey is sold by volume.** The supplied list gives it as 500 ml where
      every other honey is by weight. Recorded verbatim; change the unit if it was a slip.
- [~] **Real business contact details** — confirmed and published 2026-09-02:
      `aljoozkashmir@gmail.com`, +91 95961 92989 (also WhatsApp), Brari Gund, Chadoora,
      Budgam 191113, and the Instagram profile. Address spelling and FSSAI number
      confirmed 2026-12-25. Left out on AL-JOOZ's side: GSTIN. **Still missing: opening hours and a
      named grievance officer**; complaints go to the phone and email until then.
- [ ] **Razorpay**: the live keys, the webhook to `/api/razorpay/webhook` and its secret, then
      `PAYMENTS_MODE=live` and a new deployment.
- [ ] **A clean database for real orders**, a verified mail domain in Resend, and the addresses that
      may open `/orders`. Rate limits are still held in memory, for each server separately.
- [ ] **Real stock counts**, typed in on `/orders/stock`.
- [ ] **Ingredients** for Hing, Saffron Cream, Rose Water and Royal Sabaya, from the packs.
- [ ] **A new photograph of the walnut kernels.** The label in the current one shows a wrong web
      address and phone number.
- [~] **Policy pages.** AL-JOOZ's terms as of 2026-12-25; the draft notice is off. A lawyer has not
      reviewed them or the label claims.

Also outstanding, and each a decision rather than a task:

- [x] **Real pack sizes per SKU** — every size now comes from the supplied price list.
- [x] **Order terms.** `MINIMUM_ORDER_VALUE` (₹2,000) and `DELIVERY_CHARGE` (₹99) in
      `content/pricing.ts`. Delivery is flat on every order and there is no free tier; carts
      below the minimum cannot check out, enforced in the cart, the drawer, the checkout page
      and again in `app/api/checkout/route.ts` so a stale tab or a hand-rolled POST cannot
      get past it.
- [ ] **A delivery-time schedule.** Still deliberately unstated — `/shipping` says times vary
      rather than printing a figure the brand cannot hold to.
- [ ] **Coupon codes, if any.** The cart state supports coupons but no UI was built: a box
      that can only answer "invalid code" is worse than no box.

---

## Licence

Private. All product photography and copy belong to AL-JOOZ.
