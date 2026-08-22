import { describe, it, expect } from 'vitest';
import { cartReducer, lineKey, MAX_QUANTITY_PER_LINE } from '@/lib/cart/reducer';

const KEY = lineKey('p1', 'v1');
const add = (quantity = 1, variantId = 'v1') =>
  ({ type: 'add', productId: 'p1', variantId, quantity }) as const;

describe('cartReducer', () => {
  it('adds a new line', () => {
    expect(cartReducer([], add(2))).toEqual([
      { key: KEY, productId: 'p1', variantId: 'v1', quantity: 2 },
    ]);
  });

  it('merges a repeat add of the same variant', () => {
    const state = cartReducer(cartReducer([], add(2)), add(3));
    expect(state).toHaveLength(1);
    expect(state[0].quantity).toBe(5);
  });

  it('keeps different variants of one product as separate lines', () => {
    const state = cartReducer(cartReducer([], add(1, 'v1')), add(1, 'v2'));
    expect(state).toHaveLength(2);
    expect(state.map((l) => l.variantId)).toEqual(['v1', 'v2']);
  });

  it('removes a line when quantity is set to zero', () => {
    const state = cartReducer(cartReducer([], add(1)), { type: 'setQuantity', key: KEY, quantity: 0 });
    expect(state).toEqual([]);
  });

  it('never lets quantity go negative', () => {
    const state = cartReducer(cartReducer([], add(1)), { type: 'setQuantity', key: KEY, quantity: -5 });
    expect(state).toEqual([]);
  });

  it('caps quantity per line', () => {
    const state = cartReducer([], add(500));
    expect(state[0].quantity).toBe(MAX_QUANTITY_PER_LINE);
  });

  it('ignores an add of zero', () => {
    expect(cartReducer([], add(0))).toEqual([]);
  });

  it('removes by key', () => {
    const state = cartReducer(cartReducer([], add(1)), { type: 'remove', key: KEY });
    expect(state).toEqual([]);
  });

  it('leaves other lines alone when removing', () => {
    const state = cartReducer(cartReducer(cartReducer([], add(1, 'v1')), add(1, 'v2')), {
      type: 'remove',
      key: KEY,
    });
    expect(state.map((l) => l.variantId)).toEqual(['v2']);
  });

  it('clears everything', () => {
    expect(cartReducer(cartReducer([], add(1)), { type: 'clear' })).toEqual([]);
  });

  it('rebuilds keys and drops junk when hydrating from storage', () => {
    const state = cartReducer([], {
      type: 'hydrate',
      lines: [
        { key: 'stale', productId: 'p1', variantId: 'v1', quantity: 3 },
        { key: 'bad', productId: '', variantId: 'v9', quantity: 2 },
        { key: 'zero', productId: 'p2', variantId: 'v1', quantity: 0 },
      ],
    });
    expect(state).toEqual([{ key: KEY, productId: 'p1', variantId: 'v1', quantity: 3 }]);
  });

  it('does not mutate the previous state', () => {
    const before = cartReducer([], add(1));
    const snapshot = structuredClone(before);
    cartReducer(before, add(4));
    expect(before).toEqual(snapshot);
  });
});
