import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilterPanel } from '@/components/shop/FilterPanel';
import { ActiveFilters } from '@/components/shop/ActiveFilters';
import { ResultCount } from '@/components/shop/ResultCount';
import { SortSelect } from '@/components/shop/SortSelect';
import { CategoryRail } from '@/components/shop/CategoryRail';
import {
  buildFacets,
  defaultFilterState,
  activeChips,
  type FilterState,
} from '@/lib/commerce/local/filters';
import { products } from '@/content/products';
import { categories } from '@/content/categories';

const state = (overrides: Partial<FilterState> = {}): FilterState => ({
  ...defaultFilterState(),
  ...overrides,
});

const facetsFor = (current: FilterState) => buildFacets(products, current, categories);

describe('FilterPanel', () => {
  it('groups the controls under named legends', () => {
    render(
      <FilterPanel state={state()} facets={facetsFor(state())} onChange={() => {}} />,
    );
    expect(screen.getByRole('group', { name: 'Category' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Pack size' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Price' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Availability' })).toBeInTheDocument();
  });

  it('offers no rating filter while there are no reviews', () => {
    render(<FilterPanel state={state()} facets={facetsFor(state())} onChange={() => {}} />);
    expect(screen.queryByText(/star/i)).toBeNull();
    expect(screen.queryByText(/rating/i)).toBeNull();
  });

  it('hides the category group on a category page', () => {
    render(
      <FilterPanel
        state={state()}
        facets={facetsFor(state())}
        showCategories={false}
        onChange={() => {}}
      />,
    );
    expect(screen.queryByRole('group', { name: 'Category' })).toBeNull();
    expect(screen.getByRole('group', { name: 'Pack size' })).toBeInTheDocument();
  });

  it('reports the category a shopper ticks', async () => {
    const onChange = vi.fn();
    render(<FilterPanel state={state()} facets={facetsFor(state())} onChange={onChange} />);

    await userEvent.click(screen.getByRole('checkbox', { name: /^Honey/ }));

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ categories: ['honey'] }));
  });

  it('unticks an already-selected category rather than adding it twice', async () => {
    const onChange = vi.fn();
    const current = state({ categories: ['honey'] });
    render(<FilterPanel state={current} facets={facetsFor(current)} onChange={onChange} />);

    await userEvent.click(screen.getByRole('checkbox', { name: /^Honey/ }));

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ categories: [] }));
  });

  it('shows the number of products behind each option', () => {
    render(<FilterPanel state={state()} facets={facetsFor(state())} onChange={() => {}} />);
    // The exact accessible name, built from the live count — a loose regex here
    // would pass even if the count went missing from the label entirely.
    const honeyCount = products.filter((p) => p.categoryId === 'honey').length;
    expect(
      screen.getByRole('checkbox', { name: `Honey (${honeyCount} products)` }),
    ).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Saffron (1 product)' })).toBeInTheDocument();
  });

  it('disables an option that would return nothing, but not one already ticked', () => {
    const current = state({ categories: ['honey'] });
    render(<FilterPanel state={current} facets={facetsFor(current)} onChange={() => {}} />);

    // Honey only comes in 500 g and 1 kg, so the smallest saffron pack is now
    // unreachable — but the ticked category itself stays operable.
    expect(screen.getByRole('checkbox', { name: /^Honey/ })).toBeEnabled();
    expect(screen.getByRole('checkbox', { name: /^1 g/ })).toBeDisabled();
  });

  it('applies a typed price range only when the form is submitted', async () => {
    const onChange = vi.fn();
    render(<FilterPanel state={state()} facets={facetsFor(state())} onChange={onChange} />);

    await userEvent.type(screen.getByLabelText('From'), '500');
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: /apply price/i }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ minPrice: 500, maxPrice: undefined }),
    );
  });

  it('collapses the long pack-size list behind a "show all"', async () => {
    const facets = facetsFor(state());
    expect(facets.sizes.length).toBeGreaterThan(6);
    render(<FilterPanel state={state()} facets={facets} onChange={() => {}} />);

    const sizes = screen.getByRole('group', { name: 'Pack size' });
    expect(within(sizes).getAllByRole('checkbox')).toHaveLength(6);

    await userEvent.click(
      within(sizes).getByRole('button', { name: `Show all ${facets.sizes.length}` }),
    );
    expect(within(sizes).getAllByRole('checkbox')).toHaveLength(facets.sizes.length);

    await userEvent.click(within(sizes).getByRole('button', { name: 'Show fewer' }));
    expect(within(sizes).getAllByRole('checkbox')).toHaveLength(6);
  });

  it('keeps a ticked size visible even when it sits below the cut', async () => {
    const facets = facetsFor(state());
    const buried = facets.sizes[facets.sizes.length - 1].value;
    const current = state({ sizes: [buried] });
    render(<FilterPanel state={current} facets={facetsFor(current)} onChange={() => {}} />);

    const sizes = screen.getByRole('group', { name: 'Pack size' });
    expect(within(sizes).getByRole('checkbox', { name: new RegExp(`^${buried}`) })).toBeChecked();
  });

  it('shows every category without a cut, since they are the main way in', () => {
    const facets = facetsFor(state());
    render(<FilterPanel state={state()} facets={facets} onChange={() => {}} />);

    const group = screen.getByRole('group', { name: 'Category' });
    expect(within(group).getAllByRole('checkbox')).toHaveLength(facets.categories.length);
    expect(within(group).queryByRole('button')).toBeNull();
  });

  it('toggles in-stock only', async () => {
    const onChange = vi.fn();
    render(<FilterPanel state={state()} facets={facetsFor(state())} onChange={onChange} />);

    await userEvent.click(screen.getByRole('checkbox', { name: /in stock only/i }));

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ inStockOnly: true }));
  });
});

describe('ActiveFilters', () => {
  it('renders nothing when no filter is applied', () => {
    const { container } = render(
      <ActiveFilters chips={[]} onRemove={() => {}} onClear={() => {}} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('hands back the chip that was dismissed', async () => {
    const onRemove = vi.fn();
    const chips = activeChips(state({ categories: ['honey'] }), categories);
    render(<ActiveFilters chips={chips} onRemove={onRemove} onClear={() => {}} />);

    await userEvent.click(screen.getByRole('button', { name: /honey/i }));

    expect(onRemove).toHaveBeenCalledWith(chips[0]);
  });

  it('offers a way to clear everything at once', async () => {
    const onClear = vi.fn();
    const chips = activeChips(state({ inStockOnly: true }), categories);
    render(<ActiveFilters chips={chips} onRemove={() => {}} onClear={onClear} />);

    await userEvent.click(screen.getByRole('button', { name: /clear all/i }));

    expect(onClear).toHaveBeenCalled();
  });
});

describe('ResultCount', () => {
  it('states the total when nothing is filtered out', () => {
    render(<ResultCount shown={18} total={18} />);
    expect(screen.getByText('18 products')).toBeInTheDocument();
  });

  it('states the fraction when the grid is narrowed', () => {
    render(<ResultCount shown={2} total={18} />);
    expect(screen.getByText('2 of 18 products')).toBeInTheDocument();
  });

  it('uses the singular for a single result', () => {
    render(<ResultCount shown={1} total={18} />);
    expect(screen.getByText('1 of 18 product')).toBeInTheDocument();
  });

  it('announces changes politely', () => {
    render(<ResultCount shown={2} total={18} />);
    expect(screen.getByText('2 of 18 products')).toHaveAttribute('aria-live', 'polite');
  });
});

describe('SortSelect', () => {
  it('is a labelled native select showing the current order', () => {
    render(<SortSelect value="price-asc" onChange={() => {}} />);
    expect(screen.getByLabelText('Sort')).toHaveValue('price-asc');
  });

  it('reports the chosen order', async () => {
    const onChange = vi.fn();
    render(<SortSelect value="featured" onChange={onChange} />);

    await userEvent.selectOptions(screen.getByLabelText('Sort'), 'price-desc');

    expect(onChange).toHaveBeenCalledWith('price-desc');
  });
});

describe('CategoryRail', () => {
  it('links every category and marks the current one', () => {
    render(<CategoryRail categories={categories} activeSlug="honey" />);

    expect(screen.getByRole('link', { name: 'Honey' })).toHaveAttribute('href', '/shop/honey');
    expect(screen.getByRole('link', { name: 'Honey' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'All' })).not.toHaveAttribute('aria-current');
  });

  it('marks "All" as current on the unfiltered shop page', () => {
    render(<CategoryRail categories={categories} />);
    expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'page');
  });
});
