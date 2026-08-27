import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import * as matchers from 'vitest-axe/matchers';

import { CartProvider, useCart } from '@/lib/cart/context';
import { MINIMUM_ORDER_VALUE } from '@/lib/cart/totals';
import { products } from '@/content/products';
import { repo } from '@/lib/commerce/local';
import { categories } from '@/content/categories';
import { faqGroups } from '@/content/faq';

import { Hero } from '@/components/sections/Hero';
import { TrustStrip } from '@/components/sections/TrustStrip';
import { Bestsellers } from '@/components/sections/Bestsellers';
import { FeaturedCategories } from '@/components/sections/FeaturedCategories';
import { Newsletter } from '@/components/sections/Newsletter';
import { Footer } from '@/components/layout/Footer';
import { ProductGallery } from '@/components/products/ProductGallery';
import { ProductInfo } from '@/components/products/ProductInfo';
import { ProductTabs } from '@/components/products/ProductTabs';
import { ReviewSection } from '@/components/products/ReviewSection';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { CartView } from '@/components/cart/CartView';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { Accordion } from '@/components/ui/Accordion';

expect.extend(matchers);

// CheckoutForm pushes to the confirmation page on success. There is no app
// router outside Next, and the navigation itself is covered by the e2e pass.
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

const walnut = repo.getProduct('kashmiri-walnut-kernels')!;

/**
 * jsdom computes no layout and no cascade, so axe cannot judge contrast or
 * anything that depends on an element's box. Those two rules are checked in
 * the browser instead — see the palette notes in the spec and the Playwright
 * pass in task 20. Everything else axe knows about runs here.
 */
const RULES = {
  rules: {
    'color-contrast': { enabled: false },
    'scrollable-region-focusable': { enabled: false },
  },
};

async function expectNoViolations(container: HTMLElement) {
  expect(await axe(container, RULES)).toHaveNoViolations();
}

/**
 * axe expects a document, not a fragment: a landmark, a list item or a heading
 * is only valid relative to its ancestors. Rendering a section on its own
 * would report false violations, so each case is wrapped in a `main`.
 */
function renderPage(ui: React.ReactNode) {
  return render(
    <CartProvider products={products}>
      <main>{ui}</main>
    </CartProvider>,
  );
}

describe('homepage', () => {
  it('has no axe violations', async () => {
    const { container } = renderPage(
      <>
        <Hero image={repo.getProduct('kashmiri-shahi-kahwa')!.images[0]} />
        <TrustStrip />
        <FeaturedCategories categories={categories} products={products} />
        <Bestsellers products={repo.getBestsellers().slice(0, 4)} />
        <Newsletter />
      </>,
    );
    await expectNoViolations(container);
  });
});

describe('footer', () => {
  it('has no axe violations', async () => {
    const { container } = render(<Footer categories={categories} />);
    await expectNoViolations(container);
  });
});

describe('product page', () => {
  it('has no axe violations', async () => {
    const { container } = renderPage(
      <>
        <h1>{walnut.name}</h1>
        <ProductGallery images={walnut.images} />
        <ProductInfo product={walnut} />
        <ProductTabs
          tabs={[
            { id: 'description', label: 'Description', content: <p>{walnut.description[0]}</p> },
            { id: 'storage', label: 'Storage', content: <p>{walnut.storage}</p> },
          ]}
        />
        <ReviewSection reviews={[]} summary={null} />
      </>,
    );
    await expectNoViolations(container);
  });

  it('keeps the gallery reachable and labelled for a keyboard', async () => {
    renderPage(<ProductGallery images={walnut.images} />);

    // Every thumbnail carries an explicit label that names its position and
    // the total. Without one the accessible name is built from the image alt
    // and the index and announces as one run-on string — see the gallery notes.
    const thumbs = screen.getAllByRole('button', { name: /photograph \d+ of \d+/i });
    expect(thumbs.length).toBeGreaterThanOrEqual(walnut.images.length);
    for (const thumb of thumbs) {
      expect(thumb).toHaveAttribute('aria-label');
    }
  });
});

describe('FAQ accordion', () => {
  it('has no axe violations', async () => {
    const { container } = renderPage(
      <Accordion
        items={faqGroups[0].entries.map((entry) => ({
          question: entry.question,
          answer: (
            <>
              {entry.answer.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </>
          ),
        }))}
      />,
    );
    await expectNoViolations(container);
  });
});

/**
 * Enough walnut to clear the order minimum. Below it the checkout form renders
 * a "minimum order value" notice instead of the form, and there is nothing to
 * submit — so these tests would be asserting against the wrong screen.
 */
const CLEARS_MINIMUM = Math.ceil(MINIMUM_ORDER_VALUE / walnut.variants[0].price);

function Harness({ children }: { children: React.ReactNode }) {
  const { open, add } = useCart();
  return (
    <>
      <button onClick={open}>open cart</button>
      <button onClick={() => add(walnut.id, walnut.variants[0].id, CLEARS_MINIMUM)}>
        add walnut
      </button>
      {children}
    </>
  );
}

describe('cart drawer', () => {
  beforeEach(() => window.localStorage.clear());

  it('has no axe violations while open and holding a line', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CartProvider products={products}>
        <Harness>
          <CartDrawer />
        </Harness>
      </CartProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'add walnut' }));
    await user.click(screen.getByRole('button', { name: 'open cart' }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await expectNoViolations(container);
  });

  it('names itself, so a screen reader announces what just opened', async () => {
    const user = userEvent.setup();
    render(
      <CartProvider products={products}>
        <Harness>
          <CartDrawer />
        </Harness>
      </CartProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'open cart' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName();
  });
});

describe('cart page', () => {
  beforeEach(() => window.localStorage.clear());

  it('has no axe violations holding a line', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CartProvider products={products}>
        <main>
          <Harness>
            <CartView />
          </Harness>
        </main>
      </CartProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'add walnut' }));
    await expectNoViolations(container);
  });
});

describe('checkout form', () => {
  beforeEach(() => window.localStorage.clear());

  it('has no axe violations', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CartProvider products={products}>
        <main>
          <Harness>
            <CheckoutForm paymentMode="demo" />
          </Harness>
        </main>
      </CartProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'add walnut' }));
    await expectNoViolations(container);
  });

  it('announces validation errors rather than only colouring them', async () => {
    const user = userEvent.setup();
    render(
      <CartProvider products={products}>
        <main>
          <Harness>
            <CheckoutForm paymentMode="demo" />
          </Harness>
        </main>
      </CartProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'add walnut' }));
    // Desktop and the mobile sticky bar each carry a submit button; only one
    // is visible at a time in a browser, but jsdom applies no CSS.
    await user.click(screen.getAllByRole('button', { name: /place order/i })[0]);

    // A live region carries the summary, and each field points at its own
    // message with aria-describedby — colour alone is not a message.
    const alert = await screen.findByRole('alert');
    expect(alert).toBeInTheDocument();

    const name = screen.getByLabelText(/full name/i);
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription();
  });
});
