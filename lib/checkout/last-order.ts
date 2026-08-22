import type { Order } from '@/lib/commerce/types';

/**
 * The order just placed, held for the confirmation page.
 *
 * There is no order database yet, so the confirmation page is shown the order
 * the route handler returned rather than looking one up. sessionStorage, not
 * localStorage: it survives a reload of the confirmation page but does not
 * linger in the browser afterwards, and it never leaves the tab that placed it.
 *
 * The consequence is honest and deliberate — open the confirmation URL in
 * another tab and it says it cannot find the order, rather than inventing one.
 */
const STORAGE_KEY = 'aljooz.last-order.v1';

// The parsed value is cached against the raw string so repeated reads return
// the same object. `useSyncExternalStore` requires that: a fresh object from
// every call would re-render for ever.
let cachedRaw: string | null = null;
let cachedOrder: Order | null = null;

function readRaw(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    // Private mode or disabled storage.
    return null;
  }
}

function parse(raw: string | null): Order | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return isOrder(value) ? value : null;
  } catch {
    return null;
  }
}

/** Referentially stable between reads — safe as a store snapshot. */
export function getLastOrderSnapshot(): Order | null {
  const raw = readRaw();
  if (raw === cachedRaw) return cachedOrder;
  cachedRaw = raw;
  cachedOrder = parse(raw);
  return cachedOrder;
}

export function saveLastOrder(order: Order): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = JSON.stringify(order);
    window.sessionStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedOrder = order;
  } catch {
    // Quota or disabled storage: the confirmation page will say it cannot find
    // the order, which is better than showing a half-built one.
  }
}

export function clearLastOrder(): void {
  cachedRaw = null;
  cachedOrder = null;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to do — the value expires with the tab regardless.
  }
}

function isOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) return false;
  const order = value as Partial<Order>;
  return (
    typeof order.id === 'string' &&
    Array.isArray(order.lines) &&
    typeof order.createdAt === 'string' &&
    typeof order.totals === 'object' &&
    order.totals !== null &&
    typeof order.address === 'object' &&
    order.address !== null &&
    (order.mode === 'demo' || order.mode === 'live')
  );
}
