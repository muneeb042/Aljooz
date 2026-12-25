export type OrderStatus = 'awaiting' | 'paid' | 'packed' | 'shipped' | 'refunded';

export interface SavedLine {
  variant_id: string;
  product_id: string;
  name: string;
  label: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

/** A row of `orders`, named as the database names it. */
export interface SavedOrder {
  id: string;
  number: string;
  token: string;
  mode: 'test' | 'live';
  status: OrderStatus;
  full_name: string;
  phone: string;
  email: string;
  address1: string;
  address2: string | null;
  city: string;
  state: string;
  pincode: string;
  notes: string | null;
  payment_method: 'upi' | 'card' | 'netbanking' | 'wallet';
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  provider_order_id: string | null;
  payment_id: string | null;
  refunded_amount: number;
  courier: string | null;
  tracking_number: string | null;
  stock_short: boolean;
  stock_taken: boolean;
  attention: string | null;
  hold_expires_at: Date;
  created_at: Date;
  payment_failed_at: Date | null;
  paid_at: Date | null;
  packed_at: Date | null;
  shipped_at: Date | null;
  refunded_at: Date | null;
  lines: SavedLine[];
}

export type EmailKind = 'customer_paid' | 'shop_paid' | 'customer_shipped' | 'customer_refunded';

export interface SavedEmail {
  id: string;
  order_id: string;
  kind: EmailKind;
  amount: number | null;
  status: 'pending' | 'sending' | 'sent' | 'failed';
  attempts: number;
  sent_at: Date | null;
}
