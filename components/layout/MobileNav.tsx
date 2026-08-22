'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/cart/context';
import { cn } from '@/lib/utils/cn';

const ITEMS = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/shop', label: 'Shop', icon: 'shop' },
  { href: '/search', label: 'Search', icon: 'search' },
  { href: '/cart', label: 'Cart', icon: 'cart' },
  { href: '/account', label: 'Account', icon: 'account' },
] as const;

function Icon({ name }: { name: (typeof ITEMS)[number]['icon'] }) {
  const common = { width: 19, height: 19, viewBox: '0 0 19 19', fill: 'none', 'aria-hidden': true } as const;
  switch (name) {
    case 'home':
      return (
        <svg {...common}>
          <path d="M2 8l7.5-6L17 8v9H2V8z" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'shop':
      return (
        <svg {...common}>
          <path d="M2 6h15l-1 11H3L2 6z" stroke="currentColor" strokeWidth="1.3" />
          <path d="M6.5 6V4.5a3 3 0 016 0V6" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'search':
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.3" />
          <path d="M12.5 12.5L17 17" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'cart':
      return (
        <svg {...common}>
          <path d="M2 5h15l-1.2 12H3.2L2 5z" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'account':
      return (
        <svg {...common}>
          <circle cx="9.5" cy="6" r="3.2" stroke="currentColor" strokeWidth="1.3" />
          <path d="M2.8 17c0-3.4 3-5.6 6.7-5.6s6.7 2.2 6.7 5.6" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
  }
}

/** Sticky bottom bar. Mobile only — the desktop header carries the same links. */
export function MobileNav() {
  const pathname = usePathname();
  const { totals, hydrated } = useCart();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur-sm lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto flex max-w-md">
        {ITEMS.map((item) => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-14 flex-col items-center justify-center gap-1 text-[0.6rem] uppercase tracking-[0.1em] transition-colors',
                  active ? 'text-ink' : 'text-muted',
                )}
              >
                <Icon name={item.icon} />
                {item.label}
                {item.icon === 'cart' && hydrated && totals.itemCount > 0 ? (
                  <span
                    className="absolute right-[22%] top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[0.6rem] text-ink"
                    aria-hidden="true"
                  >
                    {totals.itemCount}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
