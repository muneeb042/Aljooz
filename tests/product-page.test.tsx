import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductInfo } from '@/components/products/ProductInfo';
import { ProductDetails } from '@/components/products/ProductDetails';
import { ProductGallery } from '@/components/products/ProductGallery';
import { ReviewSection } from '@/components/products/ReviewSection';
import { RelatedProducts } from '@/components/products/RelatedProducts';
import { CartProvider, useCart } from '@/lib/cart/context';
import { repo } from '@/lib/commerce/local';
import { products } from '@/content/products';
import { formatINR } from '@/lib/utils/format';

const walnut = products.find((p) => p.slug === 'kashmiri-walnut-kernels')!;
const honey = products.find((p) => p.slug === 'black-forest-honey-500g')!;
const kahwa = products.find((p) => p.slug === 'kashmiri-shahi-kahwa')!;

function CartProbe() {
  const { lines } = useCart();
  return <output data-testid="cart">{JSON.stringify(lines)}</output>;
}

function withCart(ui: React.ReactNode) {
  return render(
    <CartProvider products={products}>
      {ui}
      <CartProbe />
    </CartProvider>,
  );
}

const cart = () => JSON.parse(screen.getByTestId('cart').textContent || '[]');

describe('ProductInfo', () => {
  // The price appears twice by design — as the headline, and on each size
  // pill so the pack sizes can be compared. These assertions mean the headline.
  const headlinePrice = () => within(screen.getByTestId('product-price'));

  it('opens on the first size and its price', () => {
    withCart(<ProductInfo product={walnut} />);
    expect(headlinePrice().getByText(formatINR(walnut.variants[0].price))).toBeInTheDocument();
  });

  it('updates the price and size when another variant is chosen', async () => {
    const [first, second] = walnut.variants;
    withCart(<ProductInfo product={walnut} />);

    expect(headlinePrice().getByText(formatINR(first.price))).toBeInTheDocument();

    await userEvent.click(screen.getByRole('radio', { name: new RegExp(`^${second.label},`) }));

    expect(headlinePrice().getByText(formatINR(second.price))).toBeInTheDocument();
    expect(headlinePrice().queryByText(formatINR(first.price))).toBeNull();
  });

  it('shows the single size as plain text when there is nothing to choose', () => {
    withCart(<ProductInfo product={honey} />);
    expect(screen.queryByRole('radiogroup')).toBeNull();
    expect(screen.getByText(`${honey.subtitle}, ${honey.variants[0].label}`)).toBeInTheDocument();
  });

  it('floors the quantity at one', async () => {
    withCart(<ProductInfo product={walnut} />);
    const quantity = screen.getByRole('group', { name: /quantity/i });

    await userEvent.click(within(quantity).getByRole('button', { name: /decrease/i }));

    expect(within(quantity).getByText('1')).toBeInTheDocument();
  });

  it('adds the selected variant, at the chosen quantity, to the cart', async () => {
    const [, second] = walnut.variants;
    withCart(<ProductInfo product={walnut} />);

    await userEvent.click(screen.getByRole('radio', { name: new RegExp(`^${second.label},`) }));
    const quantity = screen.getByRole('group', { name: /quantity/i });
    await userEvent.click(within(quantity).getByRole('button', { name: /increase/i }));
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    expect(cart()).toEqual([
      expect.objectContaining({ productId: walnut.id, variantId: second.id, quantity: 2 }),
    ]);
  });

  it('resets the quantity to one after adding, so the next add is not doubled', async () => {
    withCart(<ProductInfo product={walnut} />);
    const quantity = screen.getByRole('group', { name: /quantity/i });

    await userEvent.click(within(quantity).getByRole('button', { name: /increase/i }));
    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    expect(within(quantity).getByText('1')).toBeInTheDocument();
  });

  it('shows no star rating anywhere, since there are no reviews', () => {
    withCart(<ProductInfo product={walnut} />);
    expect(screen.queryByLabelText(/out of 5/i)).toBeNull();
  });

  it('lists the highlights AL-JOOZ wrote', () => {
    withCart(<ProductInfo product={walnut} />);
    for (const highlight of walnut.highlights) {
      expect(screen.getByText(highlight)).toBeInTheDocument();
    }
  });
});

describe('warnings', () => {
  it('puts a warning beside the price, not down the page', () => {
    withCart(<ProductInfo product={honey} />);
    expect(screen.getByRole('note')).toHaveTextContent(/not suitable for children under one/i);
  });

  it('carries the infant warning on everything made with honey', () => {
    for (const product of products) {
      if (!/honey/i.test(`${product.name} ${product.ingredients ?? ''}`)) continue;
      expect(product.warning, product.slug).toMatch(/children under one/i);
    }
  });
});

describe('ProductDetails', () => {
  it('shows use, ingredients, allergens, storage and origin without a click', () => {
    render(<ProductDetails product={walnut} />);
    expect(screen.getByText(walnut.howToUse[0])).toBeVisible();
    expect(screen.getByText(walnut.ingredients!)).toBeVisible();
    expect(screen.getByText(walnut.allergens!)).toBeVisible();
    expect(screen.getByText(walnut.storage)).toBeVisible();
    expect(screen.getByText(walnut.origin)).toBeVisible();
  });

  it('shows a nutrition table where the pack prints one, and no empty heading elsewhere', () => {
    const { unmount } = render(<ProductDetails product={kahwa} />);
    expect(screen.getByRole('table', { name: /nutrition per 100 g/i })).toBeInTheDocument();
    unmount();
    render(<ProductDetails product={walnut} />);
    expect(screen.queryByText(/nutrition/i)).toBeNull();
  });
});

describe('ReviewSection', () => {
  it('shows each review and the average', () => {
    render(
      <ReviewSection
        reviews={[
          {
            id: 'r1',
            productId: walnut.id,
            author: 'Test',
            rating: 4,
            body: 'Fresh.',
            createdAt: '2026-01-01',
            verifiedPurchase: false,
          },
        ]}
        summary={{ average: 4, total: 1, distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 0 } }}
      />,
    );
    expect(screen.getByText('Fresh.')).toBeInTheDocument();
    expect(screen.getByLabelText('4.0 out of 5 from 1 reviews')).toBeInTheDocument();
  });
});

describe('ProductGallery', () => {
  it('renders every photograph with its own alt text', () => {
    render(<ProductGallery images={kahwa.images} />);
    for (const image of kahwa.images) {
      expect(screen.getByAltText(image.alt)).toBeInTheDocument();
    }
  });

  it('offers a thumbnail per photograph, marking the current one', async () => {
    render(<ProductGallery images={kahwa.images} />);
    const thumbs = screen.getAllByRole('button', { name: /^Show photograph/ });
    expect(thumbs).toHaveLength(kahwa.images.length);
    expect(thumbs[0]).toHaveAttribute('aria-current', 'true');

    await userEvent.click(thumbs[1]);
    expect(thumbs[1]).toHaveAttribute('aria-current', 'true');
    expect(thumbs[0]).not.toHaveAttribute('aria-current', 'true');
  });

  it('offers no thumbnails for a product with a single photograph', () => {
    render(<ProductGallery images={[kahwa.images[0]]} />);
    expect(screen.queryByRole('button', { name: /^Show photograph/ })).toBeNull();
  });

  it('says so when the photograph is a typographic placeholder', () => {
    const placeholder = { ...kahwa.images[0], isPlaceholder: true, isStock: false };
    render(<ProductGallery images={[placeholder]} />);
    expect(screen.getByText(/photograph to follow/i)).toBeInTheDocument();
  });

  it('says so when the photograph is of the ingredient rather than the pack', () => {
    // Rose Water has no AL-JOOZ photography: its folder duplicates another
    // product's. It shows a credited stock photograph, and a visitor must not
    // be able to mistake that for a picture of the pack they will receive.
    const rose = products.find((p) => p.slug === 'rose-water')!;
    expect(rose.images[0].isStock).toBe(true);
    render(<ProductGallery images={rose.images} />);
    expect(screen.getByText(/not the AL-JOOZ pack/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /image credit/i })).toHaveAttribute('href', '/credits');
  });
});

describe('RelatedProducts', () => {
  it('suggests other products without repeating the one being viewed', () => {
    const related = repo.getRelated(walnut.slug, 4);
    withCart(<RelatedProducts products={related} />);

    expect(screen.getByRole('heading', { name: /you may also like/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: walnut.name })).toBeNull();
    expect(screen.getAllByRole('article')).toHaveLength(4);
  });

  it('renders nothing when there is nothing to suggest', () => {
    const { container } = withCart(<RelatedProducts products={[]} />);
    expect(container.querySelector('section')).toBeNull();
  });
});
