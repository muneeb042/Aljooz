import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchDialog } from '@/components/search/SearchDialog';
import { SearchResults } from '@/components/search/SearchResults';
import { SearchEmptyState } from '@/components/search/SearchEmptyState';
import { SearchInput } from '@/components/search/SearchInput';
import { buildSearchIndex, searchIndex } from '@/lib/search';
import { repo } from '@/lib/commerce/local';
import { products } from '@/content/products';
import { categories } from '@/content/categories';
import { kitchenCategories } from '@/content/categories';
import { formatINR } from '@/lib/utils/format';

const index = buildSearchIndex(products, categories);

function mockIndexFetch(response: unknown = index, ok = true) {
  const fetchMock = vi.fn(async () => ({
    ok,
    json: async () => response,
  })) as unknown as typeof fetch;
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

beforeEach(() => {
  mockIndexFetch();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('searchIndex', () => {
  it('ranks the browser index exactly as the server ranks the catalogue', () => {
    // The whole point of sharing the scoring code: the instant dialog and the
    // /search page must never disagree about what comes first.
    for (const query of ['walnut', 'saffron', 'honey', 'walnut oil', 'kesar', 'kashmiri']) {
      expect(searchIndex(index, query, 50).map((result) => result.entry.slug)).toEqual(
        repo.search(query).map((result) => result.product.slug),
      );
    }
  });

  it('finds both walnut products', () => {
    const slugs = searchIndex(index, 'walnut').map((result) => result.entry.slug);
    expect(slugs).toContain('kashmiri-walnut-kernels');
    expect(slugs).toContain('walnut-oil');
  });

  it('returns nothing for a nonsense query or an empty one', () => {
    expect(searchIndex(index, 'zzzqqq')).toEqual([]);
    expect(searchIndex(index, '   ')).toEqual([]);
  });

  it('caps how many results it hands back', () => {
    expect(searchIndex(index, 'kashmiri', 3).length).toBeLessThanOrEqual(3);
  });

  it('carries what a result row needs to render', () => {
    const [first] = searchIndex(index, 'saffron');
    expect(first.entry.slug).toBe('kashmiri-saffron');
    expect(first.entry.image.src).toMatch(/^\/products\//);
    expect(first.entry.price).toBeGreaterThan(0);
    expect(first.entry.sizeLabel).toBeTruthy();
  });
});

describe('SearchInput', () => {
  it('is a labelled search field', () => {
    render(<SearchInput value="" onChange={() => {}} />);
    expect(screen.getByRole('searchbox', { name: /search/i })).toBeInTheDocument();
  });

  it('reports what is typed', async () => {
    const onChange = vi.fn();
    render(<SearchInput value="" onChange={onChange} />);
    await userEvent.type(screen.getByRole('searchbox'), 'w');
    expect(onChange).toHaveBeenCalledWith('w');
  });

  it('offers a clear button only once there is something to clear', async () => {
    const onChange = vi.fn();
    const { rerender } = render(<SearchInput value="" onChange={onChange} />);
    expect(screen.queryByRole('button', { name: /clear/i })).toBeNull();

    rerender(<SearchInput value="walnut" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: /clear/i }));
    expect(onChange).toHaveBeenCalledWith('');
  });
});

describe('SearchResults', () => {
  const results = searchIndex(index, 'walnut');

  it('links each result to its product page', () => {
    render(<SearchResults results={results} />);
    expect(screen.getByRole('link', { name: /Kashmiri Walnut Kernels/ })).toHaveAttribute(
      'href',
      '/product/kashmiri-walnut-kernels',
    );
  });

  it('shows the price each product starts from, with its pack size', () => {
    render(<SearchResults results={results} />);
    const kernels = results.find((result) => result.entry.slug === 'kashmiri-walnut-kernels')!;
    const row = screen.getByRole('link', { name: /Kashmiri Walnut Kernels/ });
    expect(within(row).getByText(formatINR(kernels.entry.price))).toBeInTheDocument();
    expect(within(row).getByText(kernels.entry.sizeLabel)).toBeInTheDocument();
  });

  it('shows no star rating, since there are no reviews', () => {
    render(<SearchResults results={results} />);
    expect(screen.queryByLabelText(/out of 5/i)).toBeNull();
  });
});

describe('SearchEmptyState', () => {
  it('suggests the six kitchen categories rather than showing a bare "no results"', () => {
    render(<SearchEmptyState query="zzzqqq" categories={kitchenCategories} />);
    expect(screen.getByText(/zzzqqq/)).toBeInTheDocument();
    for (const category of kitchenCategories) {
      expect(screen.getByRole('link', { name: category.name })).toHaveAttribute(
        'href',
        `/shop/${category.slug}`,
      );
    }
  });

  it('invites a search when nothing has been typed yet', () => {
    render(<SearchEmptyState categories={kitchenCategories} />);
    expect(screen.queryByText(/nothing matches/i)).toBeNull();
    expect(screen.getAllByRole('link').length).toBe(kitchenCategories.length);
  });
});

describe('SearchDialog', () => {
  function open() {
    return render(<Harness />);
  }

  it('lists both walnut products as you type', async () => {
    open();
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await userEvent.type(screen.getByRole('searchbox'), 'walnut');

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Kashmiri Walnut Kernels/ })).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: /Walnut Oil/ })).toBeInTheDocument();
  });

  it('fetches the index once, however much is typed', async () => {
    const fetchMock = mockIndexFetch();
    open();
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await userEvent.type(screen.getByRole('searchbox'), 'walnut');
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Walnut Oil/ })).toBeInTheDocument();
    });
    await userEvent.type(screen.getByRole('searchbox'), ' oil');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('shows the empty state with category suggestions for a nonsense query', async () => {
    open();
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await userEvent.type(screen.getByRole('searchbox'), 'zzzqqq');

    await waitFor(() => {
      expect(screen.getByText(/nothing matches/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: 'Saffron' })).toBeInTheDocument();
  });

  it('closes on Escape and gives focus back to the trigger', async () => {
    open();
    const trigger = screen.getByRole('button', { name: 'Search' });
    await userEvent.click(trigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it('starts fresh on reopening, so the next query does not append to the last', async () => {
    open();
    const trigger = screen.getByRole('button', { name: 'Search' });

    await userEvent.click(trigger);
    await userEvent.type(screen.getByRole('searchbox'), 'walnut');
    expect(screen.getByRole('searchbox')).toHaveValue('walnut');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    await userEvent.click(trigger);
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  it('puts the cursor straight in the search field', async () => {
    open();
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await waitFor(() => expect(screen.getByRole('searchbox')).toHaveFocus());
  });

  it('opens on Ctrl-K and closes on a second press', async () => {
    open();
    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());

    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('always offers the full results page, whatever is typed', async () => {
    open();
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await userEvent.type(screen.getByRole('searchbox'), 'walnut');

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /see all results for .walnut./i })).toHaveAttribute(
        'href',
        '/search?q=walnut',
      );
    });
  });

  it('says so, rather than showing nothing, when the index will not load', async () => {
    mockIndexFetch(null, false);
    open();
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await userEvent.type(screen.getByRole('searchbox'), 'walnut');

    await waitFor(() => {
      expect(screen.getByText(/could not load/i)).toBeInTheDocument();
    });
    // The full results page is server-rendered, so it still works.
    expect(screen.getByRole('link', { name: /see all results for .walnut./i })).toBeInTheDocument();
  });

  it('submits to the full results page, so Enter works without JavaScript', async () => {
    open();
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(screen.getByRole('search')).toHaveAttribute('action', '/search');
    expect(screen.getByRole('searchbox')).toHaveAttribute('name', 'q');
  });
});

/** The dialog plus the trigger that owns it, as the header wires them up. */
function Harness() {
  return <SearchDialog categories={kitchenCategories} />;
}
