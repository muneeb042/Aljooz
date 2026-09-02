/**
 * Run axe against the real pages, in a real browser.
 *
 * `tests/a11y.test.tsx` runs axe in jsdom, which computes no layout and no
 * cascade — so the rules that need a box or a computed colour (colour contrast
 * above all, and this palette puts gold on cream) are switched off there and
 * checked here instead.
 *
 *   BASE=http://localhost:3040 node axe-check.mjs
 *
 * Exits non-zero if any page has a violation.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from '@playwright/test';

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve('axe-core'), 'utf8');

const BASE = process.env.BASE ?? 'http://localhost:3040';

const PAGES = [
  ['/', 'homepage'],
  ['/shop', 'shop'],
  ['/shop/saffron', 'category'],
  ['/product/kashmiri-walnut-kernels', 'product'],
  ['/cart', 'cart'],
  ['/checkout', 'checkout'],
  ['/search?q=walnut', 'search results'],
  ['/journal', 'journal'],
  ['/journal/reading-saffron-quality', 'article'],
  ['/kashmir', 'kashmir'],
  ['/about', 'about'],
  ['/faq', 'faq'],
  ['/contact', 'contact'],
  ['/shipping', 'shipping'],
  ['/credits', 'image credits'],
  ['/product/kashmiri-rajma', 'product on a stock photograph'],
  ['/this-page-does-not-exist', '404'],
];

const VIEWPORTS = [
  ['desktop', { width: 1440, height: 900 }],
  ['mobile', { width: 390, height: 844 }],
];

const browser = await chromium.launch();
let violations = 0;

for (const [label, viewport] of VIEWPORTS) {
  const page = await browser.newPage({ viewport });

  for (const [path, name] of PAGES) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
    // Let the cart hydrate and any fade-in settle; axe reads computed styles.
    await page.waitForTimeout(500);
    await page.addScriptTag({ content: axeSource });

    const results = await page.evaluate(async () => {
      // @ts-expect-error injected above
      return window.axe.run(document, {
        resultTypes: ['violations'],
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
      });
    });

    for (const violation of results.violations) {
      violations += 1;
      console.log(`\n${label} · ${name}  [${violation.impact}] ${violation.id}`);
      console.log(`  ${violation.help}`);
      for (const node of violation.nodes.slice(0, 3)) {
        console.log(`  → ${node.target.join(' ')}`);
        const summary = (node.failureSummary ?? '').split('\n').filter(Boolean).slice(1, 3);
        for (const line of summary) console.log(`      ${line.trim()}`);
      }
      if (violation.nodes.length > 3) {
        console.log(`  … and ${violation.nodes.length - 3} more nodes`);
      }
    }
  }

  await page.close();
}

await browser.close();

console.log(
  violations === 0
    ? `\nNo axe violations across ${PAGES.length} pages at both viewports.`
    : `\n${violations} violation types found.`,
);
process.exit(violations > 0 ? 1 : 0);
