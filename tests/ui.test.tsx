import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Input } from '@/components/ui/Input';
import { Accordion } from '@/components/ui/Accordion';

describe('Button', () => {
  it('renders a button by default', () => {
    render(<Button>Add to Cart</Button>);
    expect(screen.getByRole('button', { name: 'Add to Cart' })).toBeInTheDocument();
  });

  it('renders a link when given href', () => {
    render(<Button href="/shop">Shop Kashmir</Button>);
    expect(screen.getByRole('link', { name: 'Shop Kashmir' })).toHaveAttribute('href', '/shop');
  });

  it('defaults to type=button so it never submits a form by accident', () => {
    render(<Button>Filter</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('respects disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Sold out
      </Button>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('Drawer', () => {
  it('exposes an accessible dialog labelled by its title', () => {
    render(
      <Drawer open onClose={() => {}} title="Your cart">
        <p>body</p>
      </Drawer>,
    );
    expect(screen.getByRole('dialog', { name: 'Your cart' })).toBeInTheDocument();
  });

  it('renders nothing when closed', () => {
    render(
      <Drawer open={false} onClose={() => {}} title="Your cart">
        <p>body</p>
      </Drawer>,
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('closes on Escape', async () => {
    const onClose = vi.fn();
    render(
      <Drawer open onClose={onClose} title="Your cart">
        <p>body</p>
      </Drawer>,
    );
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('closes from the close button', async () => {
    const onClose = vi.fn();
    render(
      <Drawer open onClose={onClose} title="Your cart">
        <p>body</p>
      </Drawer>,
    );
    await userEvent.click(screen.getByRole('button', { name: /close your cart/i }));
    expect(onClose).toHaveBeenCalled();
  });

  it('moves focus into the panel when it opens', () => {
    render(
      <Drawer open onClose={() => {}} title="Your cart">
        <button>Inside</button>
      </Drawer>,
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it('locks background scrolling while open', () => {
    const { unmount } = render(
      <Drawer open onClose={() => {}} title="Your cart">
        <p>body</p>
      </Drawer>,
    );
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).not.toBe('hidden');
  });
});

describe('Input', () => {
  it('associates its label with the control', () => {
    render(<Input label="PIN code" name="pincode" />);
    expect(screen.getByLabelText(/pin code/i)).toBeInTheDocument();
  });

  it('announces an error through aria-describedby and aria-invalid', () => {
    render(<Input label="PIN code" name="pincode" error="Enter a valid 6-digit PIN code" />);
    const field = screen.getByLabelText(/pin code/i);
    expect(field).toHaveAttribute('aria-invalid', 'true');
    const describedBy = field.getAttribute('aria-describedby')!;
    expect(document.getElementById(describedBy)).toHaveTextContent('Enter a valid 6-digit PIN code');
  });
});

describe('Accordion', () => {
  it('starts collapsed and toggles open', async () => {
    render(<Accordion items={[{ question: 'How is it shipped?', answer: 'In protective packaging.' }]} />);
    const trigger = screen.getByRole('button', { name: /how is it shipped/i });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('In protective packaging.')).toBeVisible();
  });
});
