import { OrdersNav } from '@/components/orders/OrdersNav';
import { StockForm } from '@/components/orders/StockForm';
import { repo } from '@/lib/commerce/local';
import { requireAdmin } from '@/lib/orders/session';
import { ensureStock, listStock } from '@/lib/orders/store';

export default async function StockPage() {
  const db = await requireAdmin();
  const products = repo.getProducts();
  await ensureStock(
    db,
    products.flatMap((product) =>
      product.variants.map((variant) => ({ variantId: variant.id, inventory: variant.inventory })),
    ),
  );
  const stock = new Map((await listStock(db)).map((row) => [row.variant_id, row]));

  return (
    <>
      <OrdersNav current="stock" />
      <h1 className="mt-6 font-display text-3xl text-ink">Stock</h1>
      <p className="mt-2 text-muted">
        How many packs you have. A paid order takes its packs off by itself.
      </p>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {products.map((product) => (
          <li key={product.id} className="py-5">
            <h2 className="font-display text-lg text-ink">{product.name}</h2>
            <div className="mt-3 grid gap-5 sm:grid-cols-2">
              {product.variants.map((variant) => {
                const row = stock.get(variant.id);
                if (!row) return null;
                const notes = [
                  row.held > 0 ? `${row.held} held for unpaid orders` : null,
                  row.counted_at ? null : 'Not counted yet, this is a stand-in number',
                ].filter(Boolean);
                return (
                  <div key={variant.id}>
                    <StockForm variantId={variant.id} label={variant.label} onHand={row.on_hand} />
                    {notes.length > 0 ? (
                      <p className="mt-1.5 text-sm text-muted">{notes.join('. ')}.</p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
