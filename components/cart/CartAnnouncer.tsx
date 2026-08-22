'use client';

import { useCart } from '@/lib/cart/context';

/**
 * Single polite live region for cart changes. Screen readers hear "added to
 * your cart" without focus moving anywhere.
 */
export function CartAnnouncer() {
  const { announcement } = useCart();
  return (
    <div aria-live="polite" aria-atomic="true" className="sr-only">
      {announcement}
    </div>
  );
}
