import type { Product } from '@/lib/commerce/types';

/**
 * Everything else worth knowing about a product, open on the page. A row
 * appears only where there is something to put in it.
 */
export function ProductDetails({ product, className }: { product: Product; className?: string }) {
  const rows: { title: string; content: React.ReactNode }[] = [];

  if (product.howToUse.length > 0) {
    rows.push({
      title: 'How to use',
      content: (
        <ul className="list-disc space-y-1 pl-5 marker:text-accent">
          {product.howToUse.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      ),
    });
  }

  if (product.ingredients || product.allergens) {
    rows.push({
      title: 'Ingredients',
      content: (
        <>
          {product.ingredients ? <p>{product.ingredients}</p> : null}
          {product.allergens ? <p className="mt-2 font-semibold">{product.allergens}</p> : null}
        </>
      ),
    });
  }

  if (product.nutrition && product.nutrition.length > 0) {
    rows.push({
      title: 'Nutrition per 100 g',
      content: (
        <table className="w-full max-w-sm">
          <caption className="sr-only">Nutrition per 100 g of {product.name}</caption>
          <tbody>
            {product.nutrition.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="py-1 text-left font-normal">
                  {row.label}
                </th>
                <td className="py-1 text-right tabular-nums">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    });
  }

  rows.push({ title: 'Storage', content: <p>{product.storage}</p> });
  rows.push({ title: 'Origin', content: <p>{product.origin}</p> });

  return (
    <section aria-label="Product details" className={className}>
      <div className="divide-y divide-line border-y border-line">
        {rows.map((row) => (
          <div key={row.title} className="grid gap-2 py-5 sm:grid-cols-[14rem_1fr] sm:gap-8">
            <h2 className="font-display text-2xl leading-tight text-ink">{row.title}</h2>
            <div className="max-w-2xl text-text">{row.content}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
