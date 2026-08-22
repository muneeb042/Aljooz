'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import type { Category } from '@/lib/commerce/types';
import { Wordmark } from '@/components/brand/Wordmark';
import { useCart } from '@/lib/cart/context';
import { cn } from '@/lib/utils/cn';

const NAV = [
  { href: '/shop', label: 'Shop' },
  { href: '/about', label: 'Our Story' },
  { href: '/kashmir', label: 'From Kashmir' },
  { href: '/journal', label: 'Journal' },
] as const;

const SCROLL_THRESHOLD = 80;

function subscribeToScroll(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => window.removeEventListener('scroll', onChange);
}

function isScrolled() {
  return window.scrollY > SCROLL_THRESHOLD;
}

export function Header({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const { totals, hydrated, open } = useCart();
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Read straight from the scroll position rather than mirroring it into state,
  // so the header is already correct on a page restored mid-scroll.
  const scrolled = useSyncExternalStore(subscribeToScroll, isScrolled, () => false);

  // Only the homepage has a dark hero for the header to sit over.
  const overHero = pathname === '/';
  const solid = scrolled || !overHero || mobileOpen;

  // Close both menus whenever the route changes, including on back/forward.
  // Adjusting during render is React's documented pattern for this and avoids
  // the extra commit an effect would cost.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMobileOpen(false);
    setCollectionsOpen(false);
  }

  const kitchen = categories.filter((c) => c.group === 'kitchen');
  const more = categories.filter((c) => c.group === 'more');

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-colors duration-300',
        solid
          ? 'border-b border-line bg-paper'
          : // Scrim rather than a flat fill: the nav keeps its transparency but
            // white icons stay legible where the hero photograph is bright.
            'bg-gradient-to-b from-ink/80 via-ink/40 to-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:h-18 sm:px-8">
        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className={cn(
            'flex h-11 w-11 items-center justify-center lg:hidden',
            solid ? 'text-ink' : 'text-paper',
          )}
        >
          <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
            {mobileOpen ? (
              <path d="M2 2l16 10M18 2L2 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            ) : (
              <path d="M0 1h20M0 7h20M0 13h14" stroke="currentColor" strokeWidth="1.4" />
            )}
          </svg>
        </button>

        <Wordmark onDark={!solid} className="lg:order-none" />

        <nav aria-label="Primary" className="hidden lg:flex lg:flex-1 lg:items-center lg:gap-8 lg:pl-12">
          <Link
            href="/shop"
            className={cn(
              'text-sm transition-colors',
              solid ? 'text-ink hover:text-gold' : 'text-paper hover:text-gold-light',
              pathname.startsWith('/shop') && 'text-gold',
            )}
          >
            Shop
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setCollectionsOpen(true)}
            onMouseLeave={() => setCollectionsOpen(false)}
          >
            <button
              type="button"
              aria-expanded={collectionsOpen}
              onClick={() => setCollectionsOpen((value) => !value)}
              className={cn(
                'flex items-center gap-1.5 text-sm transition-colors',
                solid ? 'text-ink hover:text-gold' : 'text-paper hover:text-gold-light',
              )}
            >
              Collections
              <svg width="9" height="6" viewBox="0 0 9 6" aria-hidden="true">
                <path d="M1 1l3.5 3.5L8 1" stroke="currentColor" strokeWidth="1.2" fill="none" />
              </svg>
            </button>

            {collectionsOpen ? (
              <div className="absolute left-1/2 top-full z-50 w-[34rem] -translate-x-1/2 pt-4">
                <div className="grid grid-cols-2 gap-x-8 gap-y-1 border border-line bg-paper p-6 shadow-lg animate-fade-in">
                  <div>
                    <p className="mb-3 text-[0.65rem] uppercase tracking-[0.2em] text-gold">
                      The Kashmiri Kitchen
                    </p>
                    {kitchen.map((category) => (
                      <Link
                        key={category.slug}
                        href={`/shop/${category.slug}`}
                        className="block py-1.5 text-sm text-ink transition-colors hover:text-gold"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                  <div>
                    <p className="mb-3 text-[0.65rem] uppercase tracking-[0.2em] text-gold">
                      More from Kashmir
                    </p>
                    {more.map((category) => (
                      <Link
                        key={category.slug}
                        href={`/shop/${category.slug}`}
                        className="block py-1.5 text-sm text-ink transition-colors hover:text-gold"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {NAV.slice(1).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'text-sm transition-colors',
                solid ? 'text-ink hover:text-gold' : 'text-paper hover:text-gold-light',
                pathname.startsWith(item.href) && 'text-gold',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={cn('flex items-center gap-1', solid ? 'text-ink' : 'text-paper')}>
          <Link
            href="/search"
            aria-label="Search"
            className="flex h-11 w-11 items-center justify-center transition-colors hover:text-gold"
          >
            <svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true" fill="none">
              <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="M11.5 11.5L16 16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </Link>

          <Link
            href="/account"
            aria-label="Account"
            className="hidden h-11 w-11 items-center justify-center transition-colors hover:text-gold sm:flex"
          >
            <svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true" fill="none">
              <circle cx="8.5" cy="5" r="3.2" stroke="currentColor" strokeWidth="1.4" />
              <path d="M1.8 16c0-3.4 3-5.6 6.7-5.6s6.7 2.2 6.7 5.6" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </Link>

          <button
            type="button"
            onClick={open}
            className="relative flex h-11 w-11 items-center justify-center transition-colors hover:text-gold"
            aria-label={
              hydrated && totals.itemCount > 0
                ? `Open cart, ${totals.itemCount} item${totals.itemCount === 1 ? '' : 's'}`
                : 'Open cart'
            }
          >
            <svg width="17" height="18" viewBox="0 0 17 18" aria-hidden="true" fill="none">
              <path d="M1 5h15l-1.2 12H2.2L1 5z" stroke="currentColor" strokeWidth="1.4" />
              <path d="M5.5 5V3.6a3 3 0 016 0V5" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            {hydrated && totals.itemCount > 0 ? (
              <span
                className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[0.6rem] font-medium text-ink"
                aria-hidden="true"
              >
                {totals.itemCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div id="mobile-menu" className="border-t border-line bg-paper lg:hidden">
          <nav aria-label="Mobile" className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block border-b border-line py-3.5 font-display text-xl text-ink"
              >
                {item.label}
              </Link>
            ))}
            <p className="pb-2 pt-5 text-[0.65rem] uppercase tracking-[0.2em] text-gold">
              The Kashmiri Kitchen
            </p>
            {kitchen.map((category) => (
              <Link
                key={category.slug}
                href={`/shop/${category.slug}`}
                className="block py-2 text-sm text-muted"
              >
                {category.name}
              </Link>
            ))}
            <p className="pb-2 pt-5 text-[0.65rem] uppercase tracking-[0.2em] text-gold">
              More from Kashmir
            </p>
            {more.map((category) => (
              <Link
                key={category.slug}
                href={`/shop/${category.slug}`}
                className="block py-2 text-sm text-muted"
              >
                {category.name}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
