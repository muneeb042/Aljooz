'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { CartLine, CartLineView, CartTotals, Coupon, Product } from '@/lib/commerce/types';
import { cartReducer, lineKey } from './reducer';
import { computeTotals, couponDiscount } from './totals';
import { loadCart, saveCart } from './storage';
import { resolveCartLines } from './resolve';

interface CartContextValue {
  lines: CartLine[];
  view: CartLineView[];
  totals: CartTotals;
  coupon: Coupon | null;
  /** False until localStorage has been read, so the badge never flashes a stale count. */
  hydrated: boolean;
  isOpen: boolean;
  /** Announced politely to screen readers after the last cart change. */
  announcement: string;
  add: (productId: string, variantId: string, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  applyCoupon: (coupon: Coupon | null) => void;
  open: () => void;
  close: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

/**
 * `hydrated` is false on the server and true after the client mounts, which is
 * what keeps the cart badge from flashing a count during hydration. Derived
 * from the store rather than mirrored into state so it costs no extra render.
 */
const noopSubscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function CartProvider({
  children,
  products,
}: {
  children: React.ReactNode;
  /** Passed from the server layout so the client bundle carries no catalogue import. */
  products: Product[];
}) {
  const [lines, dispatch] = useReducer(cartReducer, []);
  const hydrated = useSyncExternalStore(noopSubscribe, clientSnapshot, serverSnapshot);
  const [isOpen, setIsOpen] = useState(false);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const firstRender = useRef(true);

  useEffect(() => {
    dispatch({ type: 'hydrate', lines: loadCart() });
  }, []);

  useEffect(() => {
    // Skip the initial render so an empty cart never overwrites stored lines
    // before hydration has run.
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    saveCart(lines);
  }, [lines]);

  const catalogue = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  // Shared with the checkout route, so the cart the customer sees and the order
  // the server prices are computed by exactly the same code.
  const view = useMemo<CartLineView[]>(() => resolveCartLines(products, lines), [products, lines]);

  const totals = useMemo(() => {
    const subtotal = view.reduce((sum, line) => sum + line.lineTotal, 0);
    return computeTotals(view, { discount: couponDiscount(coupon, subtotal) });
  }, [view, coupon]);

  const add = useCallback(
    (productId: string, variantId: string, quantity = 1) => {
      dispatch({ type: 'add', productId, variantId, quantity });
      const product = catalogue.get(productId);
      const variant = product?.variants.find((v) => v.id === variantId);
      setAnnouncement(
        product && variant
          ? `${product.name}, ${variant.label}, added to your cart.`
          : 'Item added to your cart.',
      );
      setIsOpen(true);
    },
    [catalogue],
  );

  const setQuantity = useCallback((key: string, quantity: number) => {
    dispatch({ type: 'setQuantity', key, quantity });
    setAnnouncement(quantity === 0 ? 'Item removed from your cart.' : `Quantity updated to ${quantity}.`);
  }, []);

  const remove = useCallback((key: string) => {
    dispatch({ type: 'remove', key });
    setAnnouncement('Item removed from your cart.');
  }, []);

  const clear = useCallback(() => {
    dispatch({ type: 'clear' });
    setAnnouncement('Your cart is empty.');
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      view,
      totals,
      coupon,
      hydrated,
      isOpen,
      announcement,
      add,
      setQuantity,
      remove,
      clear,
      applyCoupon: setCoupon,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
    }),
    [lines, view, totals, coupon, hydrated, isOpen, announcement, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside a CartProvider');
  return context;
}

export { lineKey };
