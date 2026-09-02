import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { buildMetadata } from '@/lib/seo/metadata';
import { IS_INDEXABLE } from '@/lib/seo/site';

describe('buildMetadata', () => {
  it('leaves the title absent when a page does not set one', () => {
    // Not `title: undefined` — that overrides the root layout's default rather
    // than falling through to it, and the homepage shipped with no <title>.
    const meta = buildMetadata({ description: 'Kashmir, packed.', path: '/' });
    expect('title' in meta).toBe(false);
  });

  it('sets the title when a page does', () => {
    const meta = buildMetadata({ title: 'Shop', description: 'Everything.', path: '/shop' });
    expect(meta.title).toBe('Shop');
  });

  it('canonicalises to the path it is given', () => {
    const meta = buildMetadata({ title: 'Saffron', description: 'Kesar.', path: '/shop/saffron' });
    expect(meta.alternates?.canonical).toBe('/shop/saffron');
  });

  it('keeps every page out of the index until the store can take money', () => {
    // Prices and contact details are real; the checkout is not yet. Clearing
    // IS_PRELAUNCH in lib/seo/site.ts is what opens the site to crawlers, and
    // this assertion is the reminder that it has not been cleared.
    expect(IS_INDEXABLE).toBe(false);
    const meta = buildMetadata({ title: 'Shop', description: 'Everything.', path: '/shop' });
    expect(meta.robots).toMatchObject({ index: false });
  });

  it('never indexes a cart or a checkout, whatever the store mode', () => {
    const cart = buildMetadata({ title: 'Cart', description: 'Basket.', path: '/cart', noIndex: true });
    expect(cart.robots).toMatchObject({ index: false, follow: true });

    const checkout = buildMetadata({
      title: 'Checkout',
      description: 'Pay.',
      path: '/checkout',
      noIndex: true,
      follow: false,
    });
    expect(checkout.robots).toMatchObject({ index: false, follow: false });
  });

  it('gives every page an Open Graph and a Twitter card', () => {
    const meta = buildMetadata({ title: 'Shop', description: 'Everything.', path: '/shop' });
    expect(meta.openGraph).toMatchObject({ title: 'Shop · AL-JOOZ', url: '/shop', type: 'website' });
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  it('marks an article as an article and dates it', () => {
    const meta = buildMetadata({
      title: 'Reading saffron quality',
      description: 'How to tell.',
      path: '/journal/reading-saffron-quality',
      type: 'article',
      publishedTime: '2026-02-10',
    });
    expect(meta.openGraph).toMatchObject({ type: 'article', publishedTime: '2026-02-10' });
  });
});

/* ---------------------------------------------------------------------------
 * Palette contrast.
 *
 * axe checks the rendered pages (`axe-check.mjs`), but that needs a running
 * server. This checks the tokens themselves, so a palette edit that breaks
 * WCAG AA fails `npm run verify` rather than waiting for a browser pass.
 * ------------------------------------------------------------------------- */

function token(name: string): string {
  // Vitest serves modules over http, so `import.meta.url` is not a file URL.
  const css = readFileSync(path.join(process.cwd(), 'app', 'globals.css'), 'utf8');
  const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'i'));
  if (!match) throw new Error(`token --color-${name} not found`);
  return match[1];
}

function luminance(hex: string): number {
  const channels = hex
    .replace('#', '')
    .match(/../g)!
    .map((pair) => {
      const value = parseInt(pair, 16) / 255;
      return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

describe('palette contrast', () => {
  const paper = token('paper');
  const ink = token('ink');

  it('reads body text on cream and on ink', () => {
    expect(contrast(token('text'), paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('muted'), paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(paper, ink)).toBeGreaterThanOrEqual(4.5);
  });

  it('gives gold text a readable value on each ground', () => {
    // gold-ink on cream, gold-light on ink. Each is the only one of the three
    // golds that passes on its own ground.
    expect(contrast(token('gold-ink'), paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('gold-light'), ink)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the brand gold off cream text, which is why the other two exist', () => {
    // --color-gold is 2.77:1 on cream: hairlines, borders, tints and marks
    // only. If this ever passes, the palette changed and the rule can relax.
    expect(contrast(token('gold'), paper)).toBeLessThan(4.5);
  });
});
