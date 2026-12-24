import type { CartLine, CartLineView, CartProduct } from '@/lib/commerce/types';

/**
 * Turns stored cart lines — ids and quantities — into priced lines, by looking
 * every price up in the catalogue.
 *
 * Shared by the cart context and the checkout route so the browser and the
 * server can never disagree about what an order costs. A line whose product or
 * size has left the catalogue is dropped rather than rendered broken or priced
 * at whatever the client claimed. The checkout route compares the counts and
 * refuses the order when that happens, so nobody pays for a shorter one.
 */
export function resolveCartLines(products: CartProduct[], lines: CartLine[]): CartLineView[] {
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
