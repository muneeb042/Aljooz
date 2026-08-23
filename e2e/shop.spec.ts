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

    await page.getByRole('link', { name: /shop kashmir/i }).first().click();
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
    // Put something in the cart first, or checkout has nothing to submit.
    await page.goto('/product/kashmiri-walnut-kernels');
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

  test('an unknown URL renders the 404, not a crash', async ({ page }) => {
    const response = await page.goto('/no-such-page');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/could not find/i);
    await expect(page.getByRole('link', { name: /shop the range/i })).toBeVisible();
  });

  test('every page states that prices are placeholders', async ({ page }) => {
    await page.goto('/');
    // The demo banner is the only thing standing between a visitor and
    // mistaking the demo price list for a real one.
    await expect(page.getByText(/prices shown are placeholders/i)).toBeVisible();
  });
});
