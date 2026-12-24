import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartProvider, useCart } from '@/lib/cart/context';
import { products } from '@/content/products';

const walnut = products.find((p) => p.slug === 'kashmiri-walnut-kernels')!;

function Probe() {
  const { view, totals, add, setQuantity, clear, hydrated, notice } = useCart();
  return (
    <div>
      <span data-testid="hydrated">{String(hydrated)}</span>
      <span data-testid="count">{totals.itemCount}</span>
      <span data-testid="subtotal">{totals.subtotal}</span>
      <span data-testid="lines">{view.length}</span>
      <p>{notice}</p>
      <button onClick={() => add(walnut.id, walnut.variants[0].id, 2)}>add small</button>
      <button onClick={() => add(walnut.id, walnut.variants[1].id, 1)}>add large</button>
      <button onClick={() => view[0] && setQuantity(view[0].key, 0)}>zero first</button>
      <button onClick={clear}>clear</button>
    </div>
  );
}

function renderCart() {
  return render(
    <CartProvider products={products}>
      <Probe />
    </CartProvider>,
  );
}

describe('CartProvider', () => {
  beforeEach(() => window.localStorage.clear());

  it('starts empty and reports hydration', async () => {
    renderCart();
    expect(await screen.findByTestId('hydrated')).toHaveTextContent('true');
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('resolves added lines against the catalogue and totals them', async () => {
    renderCart();
    await userEvent.click(screen.getByText('add small'));
    expect(screen.getByTestId('count')).toHaveTextContent('2');
    expect(screen.getByTestId('subtotal')).toHaveTextContent(String(walnut.variants[0].price * 2));
  });

  it('keeps two sizes of one product as separate lines', async () => {
    renderCart();
    await userEvent.click(screen.getByText('add small'));
    await userEvent.click(screen.getByText('add large'));
    expect(screen.getByTestId('lines')).toHaveTextContent('2');
    expect(screen.getByTestId('count')).toHaveTextContent('3');
  });

  it('persists across a remount', async () => {
    const first = renderCart();
    await userEvent.click(screen.getByText('add small'));
    first.unmount();

    renderCart();
    expect(await screen.findByTestId('count')).toHaveTextContent('2');
  });

  it('drops a line whose quantity goes to zero', async () => {
    renderCart();
    await userEvent.click(screen.getByText('add small'));
    await userEvent.click(screen.getByText('zero first'));
    expect(screen.getByTestId('lines')).toHaveTextContent('0');
  });

  it('ignores stored lines that no longer exist in the catalogue', async () => {
    window.localStorage.setItem(
      'aljooz.cart.v1',
      JSON.stringify([{ key: 'x', productId: 'discontinued', variantId: 'v1', quantity: 3 }]),
    );
    renderCart();
    expect(await screen.findByTestId('hydrated')).toHaveTextContent('true');
    expect(screen.getByTestId('lines')).toHaveTextContent('0');
  });

  it('says so when a saved item is no longer sold', async () => {
    window.localStorage.setItem(
      'aljooz.cart.v1',
      JSON.stringify([{ key: 'x', productId: 'discontinued', variantId: 'v1', quantity: 3 }]),
    );
    renderCart();
    expect(await screen.findByText(/no longer sold/i)).toBeInTheDocument();
  });

  it('takes up a change made in another tab instead of overwriting it', async () => {
    renderCart();
    await userEvent.click(screen.getByText('add small'));

    const theirs = JSON.parse(window.localStorage.getItem('aljooz.cart.v1')!);
    theirs.push({ key: 'k', productId: walnut.id, variantId: walnut.variants[1].id, quantity: 1 });
    window.localStorage.setItem('aljooz.cart.v1', JSON.stringify(theirs));
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'aljooz.cart.v1' }));
    });

    expect(screen.getByTestId('lines')).toHaveTextContent('2');
    expect(JSON.parse(window.localStorage.getItem('aljooz.cart.v1')!)).toHaveLength(2);
  });

  it('survives corrupt stored data', async () => {
    window.localStorage.setItem('aljooz.cart.v1', '{not json');
    renderCart();
    expect(await screen.findByTestId('count')).toHaveTextContent('0');
  });

  it('clears the cart', async () => {
    renderCart();
    await userEvent.click(screen.getByText('add small'));
    await act(async () => {
      screen.getByText('clear').click();
    });
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });
});
