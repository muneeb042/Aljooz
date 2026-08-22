import type { CreateOrderInput, PaymentOrder, PaymentProvider } from './provider';

/**
 * The provider used while AL-JOOZ has no payment credentials configured.
 *
 * It takes no money and places no order with anyone. The order id it returns
 * is prefixed `demo_` so that it can never be mistaken for a real reference —
 * not in a screenshot, not in a support email, not in a log.
 */
export const demoProvider: PaymentProvider = {
  mode: 'demo',

  async createOrder(input: CreateOrderInput): Promise<PaymentOrder> {
    void input;
    return { orderId: `demo_${randomReference()}`, mode: 'demo' };
  },
};

function randomReference(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
