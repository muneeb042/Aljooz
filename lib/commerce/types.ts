/**
 * AL-JOOZ commerce domain model.
 *
 * These types are the contract between the storefront UI and whatever backs it.
 * The v1 adapter reads static content; a Shopify/Medusa adapter can satisfy the
 * same `CommerceRepository` without any UI change.
 */

export type CategoryGroup = 'kitchen' | 'more';
export type SizeUnit = 'g' | 'kg' | 'ml' | 'l' | 'piece';

export interface Category {
  id: string;
  slug: string;
  name: string;
  /** One short line used under the category name on listing pages. */
  tagline: string;
  description: string;
  group: CategoryGroup;
  order: number;
}

export interface Size {
  value: number;
  unit: SizeUnit;
}

export interface Variant {
  id: string;
  productId: string;
  /** Human label, e.g. "250 g". Derived from `size` but stored for stability. */
  label: string;
  size: Size;
  /** Whole INR rupees. Indian retail prices carry no paise. */
  price: number;
  compareAtPrice?: number;
  sku: string;
  inventory: number;
  /** True while the price above is a placeholder rather than a real AL-JOOZ price. */
  isDemoPricing: boolean;
}

export interface ProductImage {
  src: string;
  /** AVIF sibling of `src`, preferred by the browser when supported. */
  srcAvif?: string;
  width: number;
  height: number;
  blurDataURL: string;
  alt: string;
  /** True when real photography does not yet exist for this product. */
  isPlaceholder?: boolean;
  /**
   * True for a freely-licensed photograph of the ingredient standing in for
   * photography AL-JOOZ has not shot. It is a real photograph, but it is not a
   * picture of the pack, and the site never lets it pass for one — see
   * `content/image-credits.ts`.
   */
  isStock?: boolean;
}

export interface NutritionRow {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  /** Short descriptor shown under the name on cards, e.g. "Hand-shelled, light-coloured kernels". */
  subtitle: string;
  categoryId: string;
  shortDescription: string;
  /** Body copy paragraphs, transcribed from the supplied product descriptions. */
  description: string[];
  highlights: string[];
  origin: string;
  howToUse: string[];
  storage: string;
  nutrition?: NutritionRow[];
  images: ProductImage[];
  variants: Variant[];
  tags: string[];
  keywords: string[];
  featured: boolean;
  bestseller: boolean;
  /** True where AL-JOOZ has not yet supplied or approved this copy. */
  copyNeedsApproval: boolean;
}

export type Rating = 1 | 2 | 3 | 4 | 5;

export interface Review {
  id: string;
  productId: string;
  author: string;
  location?: string;
  rating: Rating;
  title?: string;
  body: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface ReviewSummary {
  average: number;
  total: number;
  distribution: Record<Rating, number>;
}

export interface CartLine {
  /** `${productId}::${variantId}` — two sizes of one product are separate lines. */
  key: string;
  productId: string;
  variantId: string;
  quantity: number;
}

/**
 * What the cart needs to know about a product. The provider wraps every page,
 * so whatever is in here is sent with every page.
 */
export type CartProduct = Pick<Product, 'id' | 'slug' | 'name' | 'images' | 'variants'>;

export interface CartLineView extends CartLine {
  product: CartProduct;
  variant: Variant;
  lineTotal: number;
}

export interface CartTotals {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  itemCount: number;
}

export interface SearchResult {
  product: Product;
  score: number;
  matchedOn: string[];
}

export interface Coupon {
  code: string;
  /** Percentage off, or a flat rupee amount. */
  type: 'percent' | 'flat';
  value: number;
  minSubtotal?: number;
}

export interface Address {
  fullName: string;
  phone: string;
  email: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  pincode: string;
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet';

export interface Order {
  id: string;
  lines: CartLine[];
  totals: CartTotals;
  address: Address;
  paymentMethod: PaymentMethod;
  notes?: string;
  /** 'demo' when no payment provider credentials are configured. */
  mode: 'live' | 'demo';
  createdAt: string;
}
