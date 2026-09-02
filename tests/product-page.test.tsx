import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductInfo } from '@/components/products/ProductInfo';
import { ProductTabs } from '@/components/products/ProductTabs';
import { ProductGallery } from '@/components/products/ProductGallery';
import { ReviewSection } from '@/components/products/ReviewSection';
import { TrustRow } from '@/components/products/TrustRow';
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
    expect(screen.getByText(honey.variants[0].label)).toBeInTheDocument();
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

  it('lists the highlights AL-JOOZ wrote, verbatim', () => {
    withCart(<ProductInfo product={walnut} />);
    for (const highlight of walnut.highlights) {
      expect(screen.getByText(highlight)).toBeInTheDocument();
    }
  });
});

describe('TrustRow', () => {
  it('carries only the four claims the packaging supports', () => {
    render(<TrustRow />);
    const claims = screen.getAllByRole('listitem').map((item) => item.textContent);
    expect(claims).toEqual([
      'Product of Kashmir, India',
      'Hygienically Packed',
      'Secure Packaging',
      'Pan-India Delivery',
    ]);
  });

  it('makes no claim about certification, testing or provenance beyond that', () => {
    const { container } = render(<TrustRow />);
    expect(container.textContent).not.toMatch(/organic|lab.?tested|certified|non.?gmo|award/i);
  });
});

describe('ProductTabs', () => {
  const tabsFor = (product = walnut) => [
    { id: 'description', label: 'Description', content: <p>{product.shortDescription}</p> },
    { id: 'origin', label: 'Origin', content: <p>{product.origin}</p> },
    { id: 'storage', label: 'Storage', content: <p>{product.storage}</p> },
  ];

  it('shows the first panel and hides the rest', () => {
    render(<ProductTabs tabs={tabsFor()} />);
    expect(screen.getByRole('tab', { name: 'Description' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tabpanel')).toHaveTextContent(walnut.shortDescription);
    expect(screen.queryByText(walnut.origin)).toBeNull();
  });

  it('switches panel on click', async () => {
    render(<ProductTabs tabs={tabsFor()} />);
    await userEvent.click(screen.getByRole('tab', { name: 'Origin' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent(walnut.origin);
  });

  it('moves through the tabs with the arrow keys and wraps around', async () => {
    render(<ProductTabs tabs={tabsFor()} />);

    await userEvent.tab();
    expect(screen.getByRole('tab', { name: 'Description' })).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Origin' })).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent(walnut.origin);

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Storage' })).toHaveFocus();
  });

  it('jumps to the ends with Home and End', async () => {
    render(<ProductTabs tabs={tabsFor()} />);
    await userEvent.tab();

    await userEvent.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Storage' })).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Description' })).toHaveFocus();
  });

  it('keeps only the selected tab in the tab order', async () => {
    render(<ProductTabs tabs={tabsFor()} />);
    expect(screen.getByRole('tab', { name: 'Description' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Origin' })).toHaveAttribute('tabindex', '-1');
  });
});

describe('ReviewSection', () => {
  it('says plainly that there are no reviews yet', () => {
    render(
      <ReviewSection
        reviews={repo.getReviews(walnut.id)}
        summary={repo.getReviewSummary(walnut.id)}
      />,
    );
    expect(screen.getByRole('heading', { name: /reviews/i })).toBeInTheDocument();
    expect(screen.getByText(/no reviews yet/i)).toBeInTheDocument();
  });

  it('shows no average, no star row and no distribution while it is empty', () => {
    const { container } = render(
      <ReviewSection
        reviews={repo.getReviews(walnut.id)}
        summary={repo.getReviewSummary(walnut.id)}
      />,
    );
    expect(screen.queryByLabelText(/out of 5/i)).toBeNull();
    expect(container.textContent).not.toMatch(/0\.0|out of 5|\b0 reviews\b/);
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
    expect(screen.getByText(/photography.*coming soon|awaiting photography/i)).toBeInTheDocument();
  });

  it('says so when the photograph is of the ingredient rather than the pack', () => {
    // Rose Water has no AL-JOOZ photography: its folder duplicates another
    // product's. It shows a credited stock photograph, and a visitor must not
    // be able to mistake that for a picture of the pack they will receive.
    const rose = products.find((p) => p.slug === 'rose-water')!;
    expect(rose.images[0].isStock).toBe(true);
    render(<ProductGallery images={rose.images} />);
    expect(screen.getByText(/not of the AL-JOOZ pack/i)).toBeInTheDocument();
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
