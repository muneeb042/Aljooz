import { render, screen } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { ClearCartOnce } from '@/components/checkout/ClearCartOnce';
import { products } from '@/content/products';
import { CartProvider, useCart } from '@/lib/cart/context';
import { loadCart, saveCart } from '@/lib/cart/storage';

const [product] = products;
const lines = [
  { key: `${product.id}::${product.variants[0].id}`, productId: product.id, variantId: product.variants[0].id, quantity: 2 },
];

const Count = () => <output>{useCart().lines.length}</output>;
/** A page refreshed from the server gets a new copy of the catalogue. */
const page = (paid: boolean) => (
  <CartProvider products={[...products]}>
    {paid ? <ClearCartOnce orderKey="one" /> : null}
    <Count />
  </CartProvider>
);

beforeEach(() => window.localStorage.clear());

it('empties the cart when a refresh shows the order is paid', () => {
  saveCart(lines);
  const { rerender } = render(page(false));
  expect(screen.getByRole('status')).toHaveTextContent('1');
  rerender(page(true));
  expect(screen.getByRole('status')).toHaveTextContent('0');
  expect(loadCart()).toEqual([]);
});

it('leaves a new cart alone when the same order is opened again', () => {
  render(page(true)).unmount();
  saveCart(lines);
  render(page(true));
  expect(screen.getByRole('status')).toHaveTextContent('1');
});
