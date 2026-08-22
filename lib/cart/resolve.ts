import type { CartLine, CartLineView, Product } from '@/lib/commerce/types';

/**
 * Turns stored cart lines — ids and quantities — into priced lines, by looking
 * every price up in the catalogue.
 *
 * Shared by the cart context and the checkout route so the browser and the
 * server can never disagree about what an order costs. A line whose product or
 * size has left the catalogue drops out silently rather than rendering a broken
 * row or, worse, pricing at whatever the client claimed.
 */
export function resolveCartLines(products: Product[], lines: CartLine[]): CartLineView[] {
  const catalogue = new Map(products.map((product) => [product.id, product]));
  const resolved: CartLineView[] = [];

  for (const line of lines) {
    const product = catalogue.get(line.productId);
    const variant = product?.variants.find((entry) => entry.id === line.variantId);
    if (!product || !variant) continue;

    resolved.push({ ...line, product, variant, lineTotal: variant.price * line.quantity });
  }

  return resolved;
}
