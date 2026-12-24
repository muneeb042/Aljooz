/**
 * Keyboard-only walkthrough of the paths task 18 names: skip link, nav,
 * filter sheet, gallery, drawer focus trap and restore, checkout errors.
 * Reports PASS/FAIL per check; no screenshots.
 */
import { launchBrowser } from './scripts/launch-browser.mjs';

const BASE = process.env.BASE ?? 'http://localhost:3040';
const results = [];

function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
}

const described = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return 'none';
    const label =
      el.getAttribute('aria-label') ||
      el.textContent?.trim().slice(0, 40) ||
      el.getAttribute('placeholder') ||
      '';
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} "${label}"`;
  });

const browser = await launchBrowser();

/* ---- desktop ---- */
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => (document.documentElement.style.scrollBehavior = 'auto'));

  // 1. Skip link is the first stop and moves focus into main.
  await page.keyboard.press('Tab');
  const first = await described(page);
  check('skip link is the first tab stop', /skip/i.test(first), first);

  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  const afterSkip = await page.evaluate(() => {
    const main = document.getElementById('main');
    return main ? main.contains(document.activeElement) || document.activeElement === main : false;
  });
  check('skip link moves focus into main', afterSkip);

  // 2. Header nav reachable, and the categories menu answers Escape.
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  const categories = page.getByRole('button', { name: /categories/i }).first();
  await categories.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  const opened = await categories.getAttribute('aria-expanded');
  check('categories menu opens from the keyboard', opened === 'true', `aria-expanded=${opened}`);

  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  const closed = await categories.getAttribute('aria-expanded');
  const backOnTrigger = await page.evaluate(
    () => document.activeElement?.getAttribute('aria-expanded') === 'false',
  );
  check('Escape closes it and leaves focus on the trigger', closed === 'false' && backOnTrigger,
    `aria-expanded=${closed} focusRestored=${backOnTrigger}`);

  // 3. Product gallery thumbnails are operable.
  await page.goto(`${BASE}/product/kashmiri-walnut-kernels`, { waitUntil: 'domcontentloaded' });
  const thumb = page.getByRole('button', { name: /photograph 2 of/i }).first();
  await thumb.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  const pressed = await thumb.getAttribute('aria-current');
  check('gallery thumbnail activates with Enter', pressed !== null, `aria-current=${pressed}`);

  // 4. Cart drawer: trap and restore.
  // Raise the quantity first: a single pack sits below the order minimum, and
  // check 5 below needs a cart that can actually reach the checkout form.
  const more = page.getByRole('button', { name: /increase quantity/i }).first();
  if (await more.isVisible().catch(() => false)) {
    await more.click();
    await more.click();
    await page.waitForTimeout(200);
  }

  const addToCart = page.getByRole('button', { name: /add to (cart|basket)/i }).first();
  await addToCart.focus();
  const triggerBefore = await described(page);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);

  const dialog = page.getByRole('dialog');
  const dialogOpen = await dialog.isVisible().catch(() => false);
  check('add to cart opens the drawer from the keyboard', dialogOpen);

  if (dialogOpen) {
    const inside = await page.evaluate(() => {
      const d = document.querySelector('[role="dialog"]');
      return d ? d.contains(document.activeElement) : false;
    });
    check('focus moves into the drawer', inside, await described(page));

    // Tab all the way round; focus must never leave the dialog.
    let escaped = false;
    for (let i = 0; i < 25; i += 1) {
      await page.keyboard.press('Tab');
      const still = await page.evaluate(() => {
        const d = document.querySelector('[role="dialog"]');
        return d ? d.contains(document.activeElement) : false;
      });
      if (!still) {
        escaped = true;
        break;
      }
    }
    check('focus is trapped inside the drawer', !escaped);

    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    const gone = !(await dialog.isVisible().catch(() => false));
    const restored = await described(page);
    check('Escape closes the drawer', gone);
    check('focus returns to the button that opened it', restored === triggerBefore,
      `before=${triggerBefore} after=${restored}`);
  }

  // 5. Checkout announces validation errors.
  await page.goto(`${BASE}/checkout`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  const place = page.getByRole('button', { name: /place order/i }).first();
  if (await place.isVisible().catch(() => false)) {
    await place.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    const alertText = await page.getByRole('alert').first().textContent().catch(() => null);
    check('submitting an empty checkout announces a summary', Boolean(alertText?.trim()),
      (alertText ?? '').trim());
    const invalidFocused = await page.evaluate(
      () => document.activeElement?.getAttribute('aria-invalid') === 'true',
    );
    check('focus lands on the first invalid field', invalidFocused, await described(page));
  } else {
    check('checkout reachable with an empty cart', false, 'no place-order button');
  }

  await page.close();
}

/* ---- mobile: the filter sheet ---- */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${BASE}/shop`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);

  const filters = page.getByRole('button', { name: /filter/i }).first();
  if (await filters.isVisible().catch(() => false)) {
    await filters.focus();
    const before = await described(page);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);

    const sheet = page.getByRole('dialog');
    const open = await sheet.isVisible().catch(() => false);
    check('filter sheet opens from the keyboard', open);

    if (open) {
      let escaped = false;
      for (let i = 0; i < 30; i += 1) {
        await page.keyboard.press('Tab');
        const still = await page.evaluate(() => {
          const d = document.querySelector('[role="dialog"]');
          return d ? d.contains(document.activeElement) : false;
        });
        if (!still) {
          escaped = true;
          break;
        }
      }
      check('focus is trapped inside the filter sheet', !escaped);

      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      check('Escape closes the filter sheet', !(await sheet.isVisible().catch(() => false)));
      check('focus returns to the filter button', (await described(page)) === before,
        `before=${before} after=${await described(page)}`);
    }
  } else {
    check('filter sheet reachable at 390px', false, 'no filter button found');
  }

  await page.close();
}

await browser.close();

let failed = 0;
for (const r of results) {
  if (!r.ok) failed += 1;
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  — ${r.detail}` : ''}`);
}
console.log(`\n${results.length - failed}/${results.length} checks passed.`);
process.exit(failed > 0 ? 1 : 0);
