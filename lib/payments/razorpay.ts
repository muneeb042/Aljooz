import type { CreateOrderInput, PaymentOrder, PaymentProvider } from './provider';

const ORDERS_ENDPOINT = 'https://api.razorpay.com/v1/orders';

/**
 * Razorpay order creation over the REST API.
 *
 * No SDK: one authenticated POST is the whole integration on the server side,
 * and the browser half is Razorpay's own hosted checkout. Keys are read on the
 * server only and never reach the client bundle.
 *
 * Untested against the live API — no credentials have been supplied. It is
 * written to the documented contract and is unreachable until both
 * RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set.
 */
export function createRazorpayProvider(keyId: string, keySecret: string): PaymentProvider {
  return {
    mode: 'live',

    async createOrder({ amount, currency, receipt }: CreateOrderInput): Promise<PaymentOrder> {
      const response = await fetch(ORDERS_ENDPOINT, {
        method: 'POST',
        headers: {
          authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
          'content-type': 'application/json',
        },
        // Razorpay counts in the smallest currency unit; our prices are whole
        // rupees, so every amount is multiplied by 100 exactly here.
        body: JSON.stringify({ amount: Math.round(amount) * 100, currency, receipt }),
      });

      if (!response.ok) {
        throw new Error(`Razorpay rejected the order (${response.status}).`);
      }

      const order = (await response.json()) as { id?: string };
      if (!order.id) throw new Error('Razorpay returned an order without an id.');

      return { orderId: order.id, mode: 'live' };
    },
  };
}
