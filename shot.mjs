/**
 * Dev-only visual check: screenshot a route, and report horizontal overflow,
 * broken images and console errors.
 *
 *   SHOT_URL=http://localhost:3111/shop SHOT_NAME=shop node shot.mjs
 *   SHOT_VIEWPORT=mobile node shot.mjs
 *   SHOT_FULL=1 node shot.mjs        (full-page capture; slow on long pages)
 */
import { chromium } from '@playwright/test';

const OUT =
  process.env.SHOT_OUT ??
  'C:/Users/asus/AppData/Local/Temp/claude/E--Aljooz/c94159c4-073f-4b1d-b03b-3b02b6d7e21c/scratchpad';
const url = process.env.SHOT_URL ?? 'http://localhost:3111/';
const slug = process.env.SHOT_NAME ?? 'home';
const only = process.env.SHOT_VIEWPORT;
const wantFull = process.env.SHOT_FULL === '1';

const VIEWPORTS = {
  desktop: { width: 1440, height: 1000 },
  mobile: { width: 390, height: 844 },
};

const targets = only ? [[only, VIEWPORTS[only]]] : Object.entries(VIEWPORTS);
const browser = await chromium.launch();
const errors = [];

try {
  for (const [name, viewport] of targets) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.setDefaultTimeout(30_000);
    page.on('console', (m) => m.type() === 'error' && errors.push(`[${name}] ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`[${name}] pageerror: ${e.message}`));

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45_000 });

    // Sweep the page so lazy images decode, then return to the top.
    await page.evaluate(async () => {
      document.documentElement.style.scrollBehavior = 'auto';
      const step = window.innerHeight;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 250));
    });

    // Bounded wait: a stalled font or image must not hang the run.
    await Promise.race([
      page.evaluate(() =>
        Promise.all([
          document.fonts.ready,
          ...Array.from(document.images).map((img) =>
            img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }),
          ),
        ]),
      ),
      new Promise((r) => setTimeout(r, 5000)),
    ]);

    await page.screenshot({ path: `${OUT}/${slug}-${name}-top.png` });
    if (wantFull) {
      await page.screenshot({ path: `${OUT}/${slug}-${name}-full.png`, fullPage: true });
    }

    const report = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      broken: Array.from(document.images)
        .filter((i) => i.complete && i.naturalWidth === 0)
        .map((i) => i.currentSrc || i.src),
      h1Count: document.querySelectorAll('h1').length,
    }));

    console.log(
      `${name}: overflow=${report.overflow}px broken=${report.broken.length} h1=${report.h1Count}`,
    );
    if (report.broken.length) console.log('  ' + report.broken.join('\n  '));

    await context.close();
  }
} finally {
  await browser.close();
}

const real = errors.filter((e) => !e.includes('404'));
console.log(real.length ? 'CONSOLE ERRORS:\n' + real.join('\n') : 'No console errors (404 prefetches ignored).');
