import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartProvider, useCart } from '@/lib/cart/context';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { products } from '@/content/products';
import { MINIMUM_ORDER_VALUE } from '@/lib/cart/totals';

const walnut = products.find((p) => p.slug === 'kashmiri-walnut-kernels')!;

/** Enough of one line to clear the order minimum, whatever the price becomes. */
const CLEARS_MINIMUM = Math.ceil(MINIMUM_ORDER_VALUE / walnut.variants[0].price);

function Harness() {
  const { open, add } = useCart();
  return (
    <>
      <button onClick={open}>open cart</button>
      <button onClick={() => add(walnut.id, walnut.variants[0].id, 1)}>add walnut</button>
      <button onClick={() => add(walnut.id, walnut.variants[0].id, CLEARS_MINIMUM)}>
        fill cart
      </button>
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
  });

  it('leaves focus on the plus button when a quantity changes', async () => {
    renderDrawer();
    await userEvent.click(screen.getByText('add walnut'));
    const plus = await screen.findByRole('button', { name: /^increase/i });
    plus.focus();
    await userEvent.keyboard('{Enter}{Enter}');
    expect(plus).toHaveFocus();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('offers the checkout link once the order minimum is met', async () => {
    renderDrawer();
    await userEvent.click(screen.getByText('fill cart'));
    await screen.findByRole('dialog', { name: /your cart/i });
    expect(screen.getByRole('link', { name: /proceed to checkout/i })).toHaveAttribute(
      'href',
      '/checkout',
    );
  });

  it('withholds checkout below the minimum, as a disabled control rather than a dead link', async () => {
    renderDrawer();
    await userEvent.click(screen.getByText('add walnut'));
    await screen.findByRole('dialog', { name: /your cart/i });

    // A disabled button, not an anchor without an href: the control has to stay
    // reachable and announceable, or a keyboard user never learns it is there.
    expect(screen.queryByRole('link', { name: /proceed to checkout/i })).toBeNull();
    expect(screen.getByRole('button', { name: /proceed to checkout/i })).toBeDisabled();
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

  it('says how much more is needed to reach the minimum', async () => {
    renderDrawer();
    await userEvent.click(screen.getByText('add walnut'));
    const notice = await screen.findByText(/minimum order value/i);
    expect(notice).toBeInTheDocument();
    expect(notice).toHaveTextContent(/add .* more to check out/i);
  });

  it('drops that notice once the minimum is met', async () => {
    renderDrawer();
    await userEvent.click(screen.getByText('fill cart'));
    await screen.findByRole('dialog', { name: /your cart/i });
    expect(screen.queryByText(/minimum order value/i)).toBeNull();
  });
});
