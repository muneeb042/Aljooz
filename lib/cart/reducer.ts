import type { CartLine } from '@/lib/commerce/types';

/**
 * Two sizes of one product are two lines, so the key carries both ids.
 * Using a separator that cannot appear in a slug keeps parsing unnecessary.
 */
export function lineKey(productId: string, variantId: string): string {
  return `${productId}::${variantId}`;
}

export type CartAction =
  /** `max` is the most of this pack one order may hold, when the caller knows it. */
  | { type: 'add'; productId: string; variantId: string; quantity: number; max?: number }
  | { type: 'setQuantity'; key: string; quantity: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' }
  | { type: 'hydrate'; lines: CartLine[] };

/** Guards against a stale tab or a hand-edited localStorage value. */
export const MAX_QUANTITY_PER_LINE = 99;

function clamp(quantity: number, max = MAX_QUANTITY_PER_LINE): number {
  if (!Number.isFinite(quantity)) return 0;
  return Math.min(Math.max(Math.trunc(quantity), 0), max, MAX_QUANTITY_PER_LINE);
}

export function cartReducer(state: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case 'add': {
      const quantity = clamp(action.quantity, action.max);
      if (quantity === 0) return state;

      const key = lineKey(action.productId, action.variantId);
      const existing = state.find((line) => line.key === key);
      if (!existing) {
        return [...state, { key, productId: action.productId, variantId: action.variantId, quantity }];
      }
      return state.map((line) =>
        line.key === key ? { ...line, quantity: clamp(line.quantity + quantity, action.max) } : line,
      );
    }

    case 'setQuantity': {
      const quantity = clamp(action.quantity);
      if (quantity === 0) return state.filter((line) => line.key !== action.key);
      return state.map((line) => (line.key === action.key ? { ...line, quantity } : line));
    }

    case 'remove':
      return state.filter((line) => line.key !== action.key);

    case 'clear':
      return [];

    case 'hydrate':
      return action.lines
        .filter((line) => line.productId && line.variantId && clamp(line.quantity) > 0)
        .map((line) => ({
          key: lineKey(line.productId, line.variantId),
          productId: line.productId,
          variantId: line.variantId,
          quantity: clamp(line.quantity),
        }));

    default:
      return state;
  }
}
