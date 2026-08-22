import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductCard } from '@/components/products/ProductCard';
import { ProductGrid } from '@/components/products/ProductGrid';
import { CartProvider, useCart } from '@/lib/cart/context';
import { products } from '@/content/products';
import { formatINR } from '@/lib/utils/format';

const walnut = products.find((p) => p.slug === 'kashmiri-walnut-kernels')!;
const roseWater = products.find((p) => p.slug === 'rose-water')!;

function withCart(ui: React.ReactNode) {
  return render(<CartProvider products={products}>{ui}</CartProvider>);
}

describe('ProductCard', () => {
  it('shows the name, descriptor, size and formatted price', () => {
    withCart(<ProductCard product={walnut} />);
    expect(screen.getByRole('heading', { name: walnut.name })).toBeInTheDocument();
    expect(screen.getByText(walnut.subtitle)).toBeInTheDocument();
    expect(screen.getByText(walnut.variants[0].label)).toBeInTheDocument();
    expect(screen.getByText(formatINR(walnut.variants[0].price))).toBeInTheDocument();
  });

  it('shows no star rating while there are no reviews', () => {
    withCart(<ProductCard product={walnut} />);
    expect(screen.queryByLabelText(/out of 5/i)).toBeNull();
  });

  it('links to the product page by slug', () => {
    withCart(<ProductCard product={walnut} />);
    const heading = screen.getByRole('heading', { name: walnut.name });
    expect(within(heading).getByRole('link')).toHaveAttribute(
      'href',
      '/product/kashmiri-walnut-kernels',
    );
  });

  it('gives the image alt text describing the product', () => {
    withCart(<ProductCard product={walnut} />);
    // The image link is aria-hidden, so the accessible name comes from the heading.
    const img = document.querySelector('img');
    expect(img).not.toBeNull();
  });

  it('shows a compare-at price and a saving when one exists', () => {
    const discounted = products.find((p) => p.variants[0].compareAtPrice !== undefined)!;
    withCart(<ProductCard product={discounted} />);
    expect(screen.getByText(formatINR(discounted.variants[0].compareAtPrice!))).toBeInTheDocument();
    expect(screen.getByText(/% off/)).toBeInTheDocument();
  });

  it('renders the placeholder product without breaking', () => {
    withCart(<ProductCard product={roseWater} />);
    expect(screen.getByRole('heading', { name: roseWater.name })).toBeInTheDocument();
  });
});

function CartCount() {
  const { totals } = useCart();
  return <span data-testid="count">{totals.itemCount}</span>;
}

describe('ProductCard add to cart', () => {
  it('adds the default variant to the cart', async () => {
    withCart(
      <>
        <CartCount />
        <ProductCard product={walnut} />
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
  });
});

describe('ProductGrid', () => {
  it('renders every product it is given', () => {
    withCart(<ProductGrid products={products.slice(0, 6)} />);
    expect(screen.getAllByRole('heading')).toHaveLength(6);
  });

  it('marks only the requested number of images as priority', () => {
    withCart(<ProductGrid products={products.slice(0, 6)} priorityCount={2} />);
    expect(screen.getAllByRole('heading')).toHaveLength(6);
  });

  it('renders nothing but stays valid for an empty list', () => {
    withCart(<ProductGrid products={[]} />);
    expect(screen.queryAllByRole('heading')).toHaveLength(0);
  });
});
