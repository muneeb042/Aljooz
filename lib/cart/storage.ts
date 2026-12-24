import type { CartLine } from '@/lib/commerce/types';

/**
 * Cart persistence. The version suffix means a future shape change simply
 * starts customers with an empty cart rather than crashing on stale data.
 */
const STORAGE_KEY = 'aljooz.cart.v1';

export function loadCart(): CartLine[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (line): line is CartLine =>
        typeof line === 'object' &&
        line !== null &&
        typeof (line as CartLine).productId === 'string' &&
        typeof (line as CartLine).variantId === 'string' &&
        typeof (line as CartLine).quantity === 'number',
    );
  } catch {
    // Private mode, disabled storage, or corrupt JSON — start empty.
    return [];
  }
}

export function saveCart(lines: CartLine[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Quota or disabled storage: the cart still works for this session.
  }
}

/** Calls back when another tab changes the cart. Returns the unsubscribe. */
export function subscribeToCart(onChange: () => void): () => void {
  function onStorage(event: StorageEvent) {
    // A null key means the whole store was cleared.
    if (event.key === STORAGE_KEY || event.key === null) onChange();
  }
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}
