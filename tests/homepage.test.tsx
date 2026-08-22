import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CartProvider } from '@/lib/cart/context';
import { products } from '@/content/products';
import { Hero } from '@/components/sections/Hero';
import { TrustStrip } from '@/components/sections/TrustStrip';
import { Bestsellers } from '@/components/sections/Bestsellers';
import { repo } from '@/lib/commerce/local';

const heroImage = repo.getProduct('kashmiri-shahi-kahwa')!.images[0];

describe('Hero', () => {
  it('carries the single page h1', () => {
    render(<Hero image={heroImage} />);
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/finest of Kashmir/i);
  });

  it('offers both the shop and story calls to action', () => {
    render(<Hero image={heroImage} />);
    expect(screen.getByRole('link', { name: /shop kashmir/i })).toHaveAttribute('href', '/shop');
    expect(screen.getByRole('link', { name: /our story/i })).toHaveAttribute('href', '/about');
  });

  it('gives the hero image real alt text', () => {
    render(<Hero image={heroImage} />);
    expect(screen.getByRole('img').getAttribute('alt')!.length).toBeGreaterThan(20);
  });
});

describe('TrustStrip', () => {
  it('states only the four claims the business can stand behind', () => {
    render(<TrustStrip />);
    expect(screen.getByText('Product of Kashmir, India')).toBeInTheDocument();
    expect(screen.getByText('Hygienically Packed')).toBeInTheDocument();
    expect(screen.getByText('Secure Packaging')).toBeInTheDocument();
    expect(screen.getByText('Pan-India Delivery')).toBeInTheDocument();
  });

  it('makes no certification claim', () => {
    const { container } = render(<TrustStrip />);
    const text = container.textContent!.toLowerCase();
    for (const claim of ['certified', 'gi tag', 'iso', 'fssai', 'lab tested', 'award']) {
      expect(text).not.toContain(claim);
    }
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
