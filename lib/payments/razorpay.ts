import { createHmac, timingSafeEqual } from 'node:crypto';

/* ---------------------------------------------------------------------------
 * Razorpay over its REST API. No SDK: four authenticated calls and two
 * signatures are all the server side there is. Amounts are in rupees
 * everywhere else and in paise only inside this file.
 * ------------------------------------------------------------------------- */

const API = 'https://api.razorpay.com/v1';

export interface RazorpayKeys {
  keyId: string;
  keySecret: string;
  /** A test key moves no money. Razorpay itself marks every key as one or the other. */
  test: boolean;
}

/** Both keys, or null. One without the other would fail in front of a customer. */
export function razorpayKeys(): RazorpayKeys | null {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return null;
  return { keyId, keySecret, test: !keyId.startsWith('rzp_live_') };
}

/** The fields of a Razorpay payment that this store reads. */
export interface RazorpayPayment {
  id: string;
  order_id: string | null;
  status: 'created' | 'authorized' | 'captured' | 'refunded' | 'failed';
  captured: boolean;
  /** Paise. */
  amount: number;
  /** Paise, everything refunded so far. */
  amount_refunded: number | null;
}

async function call<T>(keys: RazorpayKeys, path: string, body?: object): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      authorization: `Basic ${Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString('base64')}`,
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body && JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(6_000),
  });
  // The status only: the answer can repeat the customer's details.
  if (!response.ok) throw new Error(`Razorpay answered ${response.status} to ${path.split('/')[1]}`);
  return (await response.json()) as T;
}

/** Tells Razorpay what is about to be paid. Takes no money. */
export async function createRazorpayOrder(
  keys: RazorpayKeys,
  order: { amount: number; receipt: string },
): Promise<string> {
  const { id } = await call<{ id?: string }>(keys, '/orders', {
    amount: order.amount * 100,
    currency: 'INR',
    receipt: order.receipt,
  });
  if (!id) throw new Error('Razorpay returned an order without an id');
  return id;
}

/** Every try at paying one order, failed ones included. */
export async function fetchPayments(keys: RazorpayKeys, orderId: string): Promise<RazorpayPayment[]> {
  const { items } = await call<{ items?: RazorpayPayment[] }>(
    keys,
    `/orders/${encodeURIComponent(orderId)}/payments`,
  );
  return items ?? [];
}

/** Accepts a payment the bank has approved, where the account does not do so by itself. */
export async function capturePayment(keys: RazorpayKeys, payment: RazorpayPayment) {
  return call<RazorpayPayment>(keys, `/payments/${encodeURIComponent(payment.id)}/capture`, {
    amount: payment.amount,
    currency: 'INR',
  });
}

function signedBy(secret: string, message: string, signature: string): boolean {
  const expected = Buffer.from(createHmac('sha256', secret).update(message).digest('hex'));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/**
 * Whether Razorpay vouches for a payment the browser reports. `orderId` has to
 * be the one saved with the order, never the one the browser sent.
 */
export function isPaymentSignature(
  keys: RazorpayKeys,
  payment: { orderId: string; paymentId: string; signature: string },
): boolean {
  return signedBy(keys.keySecret, `${payment.orderId}|${payment.paymentId}`, payment.signature);
}

/** Whether a webhook came from Razorpay. `body` must be exactly what arrived. */
export function isWebhookSignature(secret: string, body: string, signature: string): boolean {
  return signedBy(secret, body, signature);
}
