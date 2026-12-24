import { test, expect, type Page } from '@playwright/test';

/**
 * The path a customer actually walks: home → shop → filter → product →
 * choose a size → add to cart → cart → checkout → confirmation.
 *
 * Run against a production build (see `playwright.config.ts`). Two traps this
 * suite already fell into and now avoids:
 *
 *   - `innerText` applies CSS `text-transform`, so an uppercased button reads
 *     as "PLACE ORDER". Match case-insensitively or read `textContent`.
 *   - The size radios are `sr-only`; the styled `<label>` intercepts the
 *     pointer, correctly. Click the label, never the input.
 */

/**
 * Keyed by the input `name`, not the visible label. The names are the contract
 * the route handler validates against, and the labels carry a required
 * asterisk in their text ("Full name*") that a label-based locator would have
 * to encode — tying the test to copy rather than to the form.
 */
const CUSTOMER = {
  fullName: 'Ayesha Khan',
  email: 'ayesha@example.com',
  phone: '9812345678',
  address1: '12 Boulevard Road, Dal Gate',
  city: 'Srinagar',
  pincode: '190001',
} as const;

/** The drawer opens over the page after an add; dismiss it to carry on. */
async function closeCartDrawer(page: Page) {
  const drawer = page.getByRole('dialog');
  if (await drawer.isVisible().catch(() => false)) {
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
  }
}

test.describe('storefront', () => {
  test('a customer can buy something end to end', async ({ page }) => {
    // ---- home -------------------------------------------------------------
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page).toHaveTitle(/AL-JOOZ/i);

    await page.getByRole('link', { name: /shop all \d+ products/i }).first().click();
    await expect(page).toHaveURL(/\/shop$/);

    // ---- shop, then filter ------------------------------------------------
    const grid = page.getByRole('link', { name: /kashmiri walnut kernels/i });
    await expect(grid.first()).toBeVisible();

    const unfiltered = await page.locator('article').count();
    expect(unfiltered).toBeGreaterThan(1);

    // The filter lives behind a sheet on mobile and a rail on desktop; the
    // category landing page is the same filter by another route, and is the
    // one path that exists at both breakpoints.
    await page.goto('/shop/dry-fruits');
    await expect(page.getByRole('heading', { level: 1, name: /dry fruits/i })).toBeVisible();
    const filtered = await page.locator('article').count();
    expect(filtered).toBeGreaterThan(0);
    expect(filtered).toBeLessThan(unfiltered);

    // ---- product ----------------------------------------------------------
    await page.getByRole('link', { name: /kashmiri walnut kernels/i }).first().click();
    await expect(page).toHaveURL(/\/product\/kashmiri-walnut-kernels$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/walnut kernels/i);

    // ---- choose a size ----------------------------------------------------
    const sizes = page.getByRole('radiogroup', { name: 'Size' });
    await expect(sizes).toBeVisible();
    // Click the label: the radio itself is sr-only and the label covers it.
    await sizes.locator('label').filter({ hasText: '500 g' }).click();
    await expect(sizes.getByRole('radio', { name: /^500 g,/ })).toBeChecked();

    // ---- clear the order minimum ------------------------------------------
    // One 500 g pack sits under the minimum order value, so checkout would be
    // withheld. Three clears it.
    const increase = page.getByRole('button', { name: /increase quantity/i }).first();
    await increase.click();
    await increase.click();

    // ---- add to cart ------------------------------------------------------
    await page.getByRole('button', { name: /add to cart/i }).first().click();

    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText(/walnut kernels/i);
    await expect(drawer).toContainText('500 g');

    // ---- cart -------------------------------------------------------------
    await closeCartDrawer(page);
    await page.goto('/cart');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText(/walnut kernels/i).first()).toBeVisible();

    await page.getByRole('link', { name: /proceed to checkout/i }).first().click();
    await expect(page).toHaveURL(/\/checkout$/);

    // ---- checkout ---------------------------------------------------------
    for (const [name, value] of Object.entries(CUSTOMER)) {
      await page.locator(`[name="${name}"]`).fill(value);
    }
    await page.locator('[name="state"]').selectOption('Jammu and Kashmir');

    // Demo mode must say so before anyone hands over an address.
    await expect(page.getByText(/no payment will be taken/i).first()).toBeVisible();

    await page.getByRole('button', { name: /place order/i }).first().click();

    // ---- confirmation -----------------------------------------------------
    await expect(page).toHaveURL(/\/checkout\/confirmation$/, { timeout: 15_000 });
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/thank you/i);
    // Demo orders are prefixed so nobody mistakes one for a real order id.
    await expect(page.getByText(/demo_/i).first()).toBeVisible();
  });

  test('rejects a checkout with an empty form and says which fields', async ({ page }) => {
    // Put enough in the cart first: below the order minimum the checkout page
    // renders the minimum notice instead of the form, and there is nothing to
    // submit.
    await page.goto('/product/kashmiri-walnut-kernels');
    const bump = page.getByRole('button', { name: /increase quantity/i }).first();
    await bump.click();
    await bump.click();
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await closeCartDrawer(page);

    await page.goto('/checkout');
    await page.getByRole('button', { name: /place order/i }).first().click();

    // Scoped to the form: Next mounts its own empty `role="alert"` route
    // announcer, and an unscoped locator matches both.
    await expect(page.locator('form').getByRole('alert')).toContainText(
      /fields? need attention/i,
    );
    await expect(page).toHaveURL(/\/checkout$/);
  });

  test('withholds checkout below the minimum order value', async ({ page }) => {
    await page.goto('/product/kashmiri-walnut-kernels');
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await closeCartDrawer(page);

    await page.goto('/cart');
    await expect(page.getByText(/minimum order value/i).first()).toBeVisible();

    // The control stays present and announceable, but disabled — and there is
    // no link a determined click could still follow.
    await expect(page.getByRole('button', { name: /proceed to checkout/i })).toBeDisabled();
    await expect(page.getByRole('link', { name: /proceed to checkout/i })).toHaveCount(0);

    // Reaching /checkout directly gets the notice, not the address form.
    await page.goto('/checkout');
    await expect(page.getByRole('heading', { name: /minimum order value/i })).toBeVisible();
    await expect(page.locator('[name="fullName"]')).toHaveCount(0);
  });

  test('search finds a product and ranks food first', async ({ page }) => {
    await page.goto('/search?q=walnut');
    const first = page.locator('article').first();
    // KITCHEN_FIRST_BONUS: "walnut" must lead with the kernels, not the oil.
    await expect(first).toContainText(/walnut kernels/i);
  });

  test('the cart survives a reload', async ({ page }) => {
    await page.goto('/product/kashmiri-saffron');
    await page.getByRole('button', { name: /add to cart/i }).first().click();
    await closeCartDrawer(page);

    await page.reload();
    await page.goto('/cart');
    await expect(page.getByText(/saffron/i).first()).toBeVisible();
  });

  test('moved pages lead somewhere useful', async ({ page }) => {
    for (const [from, to] of [
      ['/kashmir', '/about'],
      ['/sourcing', '/about'],
      ['/account', '/contact'],
      ['/journal/a-beginners-guide-to-kashmiri-saffron', '/journal/reading-saffron-quality'],
    ]) {
      await page.goto(from);
      expect(new URL(page.url()).pathname, from).toBe(to);
    }
  });

  test('an unknown product or category is a real 404', async ({ page }) => {
    for (const path of ['/product/nope', '/shop/nope', '/journal/nope']) {
      expect((await page.goto(path))?.status(), path).toBe(404);
    }
  });

  test('an unknown URL renders the 404, not a crash', async ({ page }) => {
    const response = await page.goto('/no-such-page');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/could not find/i);
    await expect(page.getByRole('link', { name: /shop all products/i })).toBeVisible();
  });

  test('every page states the order minimum and the delivery charge', async ({ page }) => {
    await page.goto('/');
    // Both terms decide whether a cart can be checked out at all, so they are
    // stated before anyone starts filling one rather than sprung at checkout.
    const notice = page.getByRole('complementary', { name: /store notice/i });
    await expect(notice).toContainText(/minimum order/i);
    await expect(notice).toContainText(/delivery across india/i);
  });

  test('says plainly that orders cannot be paid for yet', async ({ page }) => {
    await page.goto('/');
    // Prices and contact details are real now, but no payment provider is
    // connected. The store must not read as a trading shop while that is true —
    // a visitor should learn it here, not after filling a cart.
    await expect(page.getByRole('complementary', { name: /store notice/i })).toContainText(
      /opening soon/i,
    );
  });

  test('credits the photographs it did not shoot', async ({ page }) => {
    await page.goto('/product/kashmiri-rajma');
    await expect(page.getByText(/not the AL-JOOZ pack/i)).toBeVisible();
    // Exact: the footer carries an 'Image credits' link on every page too.
    await page.getByRole('link', { name: 'Image credit', exact: true }).click();
    await expect(page).toHaveURL(/\/credits$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/image credits/i);
  });
});
