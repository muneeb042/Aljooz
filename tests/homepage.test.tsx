import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CartProvider } from '@/lib/cart/context';
import { products } from '@/content/products';
import { Hero } from '@/components/sections/Hero';
import { OrderFacts } from '@/components/sections/OrderFacts';
import { Bestsellers } from '@/components/sections/Bestsellers';
import { repo } from '@/lib/commerce/local';
import { DELIVERY_CHARGE, MINIMUM_ORDER_VALUE } from '@/content/pricing';
import { formatINR } from '@/lib/utils/format';

describe('Hero', () => {
  it('carries the single page h1, which says what is sold and where from', () => {
    render(<Hero productCount={products.length} featured={products.slice(0, 4)} />);
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/saffron.*from Kashmir/i);
  });

  it('leads to the shop with the real number of products', () => {
    render(<Hero productCount={products.length} featured={products.slice(0, 4)} />);
    expect(
      screen.getByRole('link', { name: `Shop all ${products.length} products` }),
    ).toHaveAttribute('href', '/shop');
  });

  it('gives the hero image real alt text', () => {
    render(<Hero productCount={products.length} featured={products.slice(0, 4)} />);
    expect(screen.getByRole('img').getAttribute('alt')!.length).toBeGreaterThan(20);
  });
});

describe('OrderFacts', () => {
  it('states the minimum order and the delivery charge the cart will apply', () => {
    render(<OrderFacts />);
    expect(screen.getByText(formatINR(MINIMUM_ORDER_VALUE))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(formatINR(DELIVERY_CHARGE)))).toBeInTheDocument();
  });

  it('makes no certification claim', () => {
    const { container } = render(<OrderFacts />);
    expect(container.textContent).not.toMatch(/certified|gi tag|lab.?tested|award|organic/i);
  });
});

describe('Bestsellers', () => {
  it('shows at most eight products and a link to the full shop', () => {
    render(
      <CartProvider products={products}>
        <Bestsellers products={repo.getBestsellers()} />
      </CartProvider>,
    );
    expect(screen.getAllByRole('heading', { level: 3 }).length).toBeLessThanOrEqual(8);
    expect(screen.getByRole('link', { name: /view all products/i })).toHaveAttribute('href', '/shop');
  });

  it('renders nothing when there are no bestsellers', () => {
    const { container } = render(
      <CartProvider products={products}>
        <Bestsellers products={[]} />
      </CartProvider>,
    );
    expect(container.querySelector('section')).toBeNull();
  });
});
