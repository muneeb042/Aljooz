import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VariantSelector } from '@/components/products/VariantSelector';
import { products } from '@/content/products';
import { formatINR } from '@/lib/utils/format';
import type { Variant } from '@/lib/commerce/types';

const walnut = products.find((p) => p.slug === 'kashmiri-walnut-kernels')!;
const honey = products.find((p) => p.slug === 'black-forest-honey-1kg')!;

const soldOut = (variant: Variant): Variant => ({ ...variant, inventory: 0 });

describe('VariantSelector', () => {
  it('offers one radio per size, named with its price', () => {
    render(
      <VariantSelector
        variants={walnut.variants}
        selectedId={walnut.variants[0].id}
        onSelect={() => {}}
      />,
    );

    const group = screen.getByRole('radiogroup', { name: /size/i });
    expect(screen.getAllByRole('radio')).toHaveLength(walnut.variants.length);
    expect(group).toBeInTheDocument();

    for (const variant of walnut.variants) {
      expect(
        screen.getByRole('radio', { name: `${variant.label}, ${formatINR(variant.price)}` }),
      ).toBeInTheDocument();
    }
  });

  it('marks the selected size', () => {
    const [first, second] = walnut.variants;
    render(
      <VariantSelector variants={walnut.variants} selectedId={second.id} onSelect={() => {}} />,
    );

    expect(screen.getByRole('radio', { name: new RegExp(`^${second.label},`) })).toBeChecked();
    expect(screen.getByRole('radio', { name: new RegExp(`^${first.label},`) })).not.toBeChecked();
  });

  it('reports the size a shopper picks', async () => {
    const onSelect = vi.fn();
    const [first, second] = walnut.variants;
    render(
      <VariantSelector variants={walnut.variants} selectedId={first.id} onSelect={onSelect} />,
    );

    await userEvent.click(screen.getByRole('radio', { name: new RegExp(`^${second.label},`) }));

    expect(onSelect).toHaveBeenCalledWith(second);
  });

  it('moves between sizes with the arrow keys, as a radio group should', async () => {
    const onSelect = vi.fn();
    const [first, second] = walnut.variants;
    render(
      <VariantSelector variants={walnut.variants} selectedId={first.id} onSelect={onSelect} />,
    );

    await userEvent.tab();
    expect(screen.getByRole('radio', { name: new RegExp(`^${first.label},`) })).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(onSelect).toHaveBeenCalledWith(second);
  });

  it('marks a sold-out size as such and stops it being picked', () => {
    const variants = [walnut.variants[0], soldOut(walnut.variants[1]), walnut.variants[2]];
    render(
      <VariantSelector variants={variants} selectedId={variants[0].id} onSelect={() => {}} />,
    );

    const gone = screen.getByRole('radio', { name: `${variants[1].label}, sold out` });
    expect(gone).toBeDisabled();
  });

  it('renders nothing for a product that comes in one size only', () => {
    expect(honey.variants).toHaveLength(1);
    const { container } = render(
      <VariantSelector
        variants={honey.variants}
        selectedId={honey.variants[0].id}
        onSelect={() => {}}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
