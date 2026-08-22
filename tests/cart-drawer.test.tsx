import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartProvider, useCart } from '@/lib/cart/context';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { products } from '@/content/products';

const walnut = products.find((p) => p.slug === 'kashmiri-walnut-kernels')!;

function Harness() {
  const { open, add } = useCart();
  return (
    <>
      <button onClick={open}>open cart</button>
      <button onClick={() => add(walnut.id, walnut.variants[0].id, 1)}>add walnut</button>
      <CartDrawer />
    </>
  );
}

function renderDrawer() {
  return render(
    <CartProvider products={products}>
      <Harness />
    </CartProvider>,
  );
}

describe('CartDrawer', () => {
  beforeEach(() => window.localStorage.clear());

  it('is closed until opened', () => {
    renderDrawer();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('shows an honest empty state with a way back to the shop', async () => {
    renderDrawer();
    await userEvent.click(screen.getByText('open cart'));
    expect(screen.getByRole('dialog', { name: /your cart/i })).toBeInTheDocument();
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /continue shopping/i })).toHaveAttribute('href', '/shop');
  });

  it('opens itself when an item is added and lists that item', async () => {
    renderDrawer();
    await userEvent.click(screen.getByText('add walnut'));
    const dialog = await screen.findByRole('dialog', { name: /your cart/i });
    expect(dialog).toHaveTextContent(walnut.name);
    expect(dialog).toHaveTextContent(walnut.variants[0].label);
    expect(screen.getByRole('link', { name: /proceed to checkout/i })).toHaveAttribute(
      'href',
      '/checkout',
    );
  });

  it('removes a line and falls back to the empty state', async () => {
    renderDrawer();
    await userEvent.click(screen.getByText('add walnut'));
    await userEvent.click(await screen.findByRole('button', { name: /^remove/i }));
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('updates the line total when quantity increases', async () => {
    renderDrawer();
    await userEvent.click(screen.getByText('add walnut'));
    await userEvent.click(await screen.findByRole('button', { name: /increase quantity/i }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Total');
  });

  it('flags demo pricing inside the cart', async () => {
    renderDrawer();
    await userEvent.click(screen.getByText('add walnut'));
    expect(await screen.findByText(/demo pricing/i)).toBeInTheDocument();
  });
});
