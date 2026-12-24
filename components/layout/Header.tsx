'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import type { Category } from '@/lib/commerce/types';
import { Wordmark } from '@/components/brand/Wordmark';
import { useCart } from '@/lib/cart/context';
import { SearchDialog } from '@/components/search/SearchDialog';
import { cn } from '@/lib/utils/cn';

const NAV = [
  { href: '/shop', label: 'Shop' },
  { href: '/about', label: 'Our story' },
  { href: '/journal', label: 'Guides' },
  { href: '/contact', label: 'Contact' },
] as const;

const navLink = 'text-base text-ink underline-offset-8 decoration-2 decoration-gold hover:underline';

export function Header({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const { totals, hydrated, open } = useCart();
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const categoriesButton = useRef<HTMLButtonElement>(null);

  /**
   * Close the categories menu and put focus back where it came from.
   *
   * The menu opens on hover for a pointer, which meant a keyboard user could
   * open it and then had no way out: Escape did nothing and focus stayed
   * wherever it was. Closing without moving focus is just as bad — the panel
   * would vanish from under the focused link.
   */
  function closeCategories(restoreFocus: boolean) {
    setCategoriesOpen(false);
    if (restoreFocus) categoriesButton.current?.focus();
  }

  // Close both menus whenever the route changes, including on back/forward.
  // Adjusting during render is React's documented pattern for this and avoids
  // the extra commit an effect would cost.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMobileOpen(false);
    setCategoriesOpen(false);
  }

  const kitchen = categories.filter((c) => c.group === 'kitchen');
  const more = categories.filter((c) => c.group === 'more');

  return (
    <header className="sticky top-0 z-40 bg-paper">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:h-18 sm:px-8">
        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className="flex h-11 w-11 items-center justify-center text-ink lg:hidden"
        >
          <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
            {mobileOpen ? (
              <path d="M2 2l16 10M18 2L2 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            ) : (
              <path d="M0 1h20M0 7h20M0 13h14" stroke="currentColor" strokeWidth="1.4" />
            )}
          </svg>
        </button>

        <Wordmark />

        <nav aria-label="Primary" className="hidden lg:flex lg:flex-1 lg:items-center lg:gap-8 lg:pl-12">
          <Link
            href="/shop"
            aria-current={pathname === '/shop' ? 'page' : undefined}
            className={cn(navLink, pathname === '/shop' && 'underline')}
          >
            Shop
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setCategoriesOpen(true)}
            onMouseLeave={() => setCategoriesOpen(false)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && categoriesOpen) {
                event.stopPropagation();
                closeCategories(true);
              }
            }}
            onBlur={(event) => {
              // Tabbing past the last link in the panel closes it. `relatedTarget`
              // is null when focus leaves the document entirely — leave it open.
              const next = event.relatedTarget as Node | null;
              if (next && !event.currentTarget.contains(next)) closeCategories(false);
            }}
          >
            <button
              type="button"
              ref={categoriesButton}
              aria-expanded={categoriesOpen}
              aria-controls="categories-menu"
              // Hovering has already opened it for a mouse, so a click must not
              // shut it again. From the keyboard (detail 0) it toggles.
              onClick={(event) => {
                const fromKeyboard = event.detail === 0;
                setCategoriesOpen((value) => (fromKeyboard ? !value : true));
              }}
              className={cn(navLink, 'flex items-center gap-1.5')}
            >
              Categories
              <svg width="9" height="6" viewBox="0 0 9 6" aria-hidden="true">
                <path d="M1 1l3.5 3.5L8 1" stroke="currentColor" strokeWidth="1.2" fill="none" />
              </svg>
            </button>

            {categoriesOpen ? (
              <div
                id="categories-menu"
                className="absolute left-1/2 top-full z-50 w-[34rem] -translate-x-1/2 pt-4"
              >
                <div className="grid grid-cols-2 gap-x-8 gap-y-1 border border-line bg-paper p-5 shadow-lg">
                  <div>
                    <p className="mb-1 px-2 text-sm text-muted">Food</p>
                    {kitchen.map((category) => (
                      <Link
                        key={category.slug}
                        href={`/shop/${category.slug}`}
                        className="block px-2 py-1.5 text-ink hover:bg-paper-deep"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                  <div>
                    <p className="mb-1 px-2 text-sm text-muted">Oils, care and more</p>
                    {more.map((category) => (
                      <Link
                        key={category.slug}
                        href={`/shop/${category.slug}`}
                        className="block px-2 py-1.5 text-ink hover:bg-paper-deep"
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
              aria-current={pathname.startsWith(item.href) ? 'page' : undefined}
              className={cn(navLink, pathname.startsWith(item.href) && 'underline')}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 text-ink">
          <SearchDialog
            categories={kitchen}
            triggerClassName="transition-colors hover:bg-paper-deep"
          />

          <button
            type="button"
            onClick={open}
            className="relative flex h-11 w-11 items-center justify-center transition-colors hover:bg-paper-deep"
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
                className="absolute right-1.5 top-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-gold px-1 text-xs font-semibold text-ink"
                aria-hidden="true"
              >
                {totals.itemCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      <div aria-hidden="true" className="guard-stripe" />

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
            <p className="pb-2 pt-5 text-sm text-accent">
              Food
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
            <p className="pb-2 pt-5 text-sm text-accent">
              Oils, care and more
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
