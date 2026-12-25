'use client';

import { useEffect } from 'react';
import { useCart } from '@/lib/cart/context';
import { saveCart } from '@/lib/cart/storage';

/**
 * Empties the cart when its order is paid. Once for each order, so opening the
 * page again later leaves a new cart alone.
 */
export function ClearCartOnce({ orderKey }: { orderKey: string }) {
  const { clear, hydrated } = useCart();

  useEffect(() => {
    if (!hydrated) return;
    const key = `aljooz.cart-cleared.${orderKey}`;
    try {
      if (window.localStorage.getItem(key)) return;
      window.localStorage.setItem(key, '1');
    } catch {
      // Storage is off, so the cart does not outlive the tab either.
      return;
    }
    // The stored copy first. Paying refreshes the page, which has the cart read
    // storage again in this same moment and would bring the old lines back.
    saveCart([]);
    clear();
  }, [clear, hydrated, orderKey]);

  return null;
}
