/**
 * Measure what each route actually ships.
 *
 * Next 16 dropped the per-route size columns from `next build`, and its build
 * manifest no longer maps routes to chunks in a readable way — so this loads
 * each page in a cold browser context and adds up the JavaScript that crosses
 * the wire. That is the number a visitor pays anyway.
 *
 *   BASE=http://localhost:3040 node perf-check.mjs
 *
 * Also reports, per page: how many images load eagerly (`priority` in Next's
 * terms means `fetchpriority=high` plus no `loading=lazy`), and the number of
 * distinct scripts.
 */
import { chromium } from '@playwright/test';

const BASE = process.env.BASE ?? 'http://localhost:3040';

const ROUTES = [
  '/',
  '/shop',
  '/shop/saffron',
  '/product/kashmiri-walnut-kernels',
  '/cart',
  '/checkout',
  '/search?q=walnut',
  '/journal',
  '/journal/reading-saffron-quality',
  '/kashmir',
  '/about',
  '/sourcing',
  '/faq',
  '/contact',
  '/privacy',
];

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} kB`;

const browser = await chromium.launch();
const rows = [];

for (const route of ROUTES) {
  // A fresh context per route, so nothing is served from a warm cache.
  const context = await browser.newContext();
  const page = await context.newPage();

  let jsBytes = 0;
  let imageBytes = 0;
  let cssBytes = 0;
  let scripts = 0;

  // `content-length` is absent on the compressed chunks Next streams, so the
  // transferred size has to come from the request's own accounting.
  const pending = [];
  page.on('response', (response) => {
    const type = response.request().resourceType();
    if (type !== 'script' && type !== 'image' && type !== 'stylesheet') return;
    pending.push(
      response
        .request()
        .sizes()
        .then(({ responseBodySize }) => {
          if (type === 'script') {
            scripts += 1;
            jsBytes += responseBodySize;
          } else if (type === 'image') {
            imageBytes += responseBodySize;
          } else {
            cssBytes += responseBodySize;
          }
        })
        .catch(() => {}),
    );
  });

  await page.goto(`${BASE}${route}`, { waitUntil: 'load' });
  // Let hydration pull anything it defers.
  await page.waitForTimeout(1200);
  await Promise.all(pending);

  const images = await page.evaluate(() =>
    // Read the attributes, not the properties: the properties do not survive
    // the load in every browser, and Next writes both.
    Array.from(document.images).map((img) => ({
      lazy: img.getAttribute('loading') === 'lazy',
      high: img.getAttribute('fetchpriority') === 'high',
      src: img.currentSrc || img.src,
    })),
  );

  const eager = images.filter((img) => !img.lazy);
  const high = images.filter((img) => img.high);

  rows.push({
    route,
    jsBytes,
    cssBytes,
    imageBytes,
    scripts,
    images: images.length,
    eager: eager.length,
    high: high.length,
    highSrcs: high.map((img) => img.src.split('/').slice(-2).join('/')),
  });

  await context.close();
}

await browser.close();

const pad = (value, width) => String(value).padEnd(width);
console.log(
  `${pad('route', 38)}${pad('JS', 11)}${pad('CSS', 10)}${pad('images', 11)}${pad('scripts', 9)}img  eager  priority`,
);
console.log('-'.repeat(100));

for (const row of rows) {
  console.log(
    pad(row.route, 38) +
      pad(kb(row.jsBytes), 11) +
      pad(kb(row.cssBytes), 10) +
      pad(kb(row.imageBytes), 11) +
      pad(row.scripts, 9) +
      pad(row.images, 5) +
      pad(row.eager, 7) +
      row.high,
  );
}

const worst = [...rows].sort((a, b) => b.jsBytes - a.jsBytes)[0];
console.log(`\nHeaviest route: ${worst.route} at ${kb(worst.jsBytes)} of JavaScript.`);

const multiPriority = rows.filter((row) => row.high > 1);
if (multiPriority.length > 0) {
  console.log('\nMore than one priority image (only the LCP element should be):');
  for (const row of multiPriority) console.log(`  ${row.route}: ${row.highSrcs.join(', ')}`);
} else {
  console.log('\nNo route marks more than one image as priority.');
}
