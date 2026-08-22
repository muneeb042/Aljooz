import { demoProvider } from './demo';
import { createRazorpayProvider } from './razorpay';

export interface CreateOrderInput {
  /** Whole rupees. Converted to paise at the provider boundary. */
  amount: number;
  currency: 'INR';
  receipt: string;
}

export interface PaymentOrder {
  orderId: string;
  mode: 'live' | 'demo';
}

export interface PaymentProvider {
  readonly mode: 'live' | 'demo';
  createOrder(input: CreateOrderInput): Promise<PaymentOrder>;
}

/**
 * Razorpay when both keys are configured, the demo provider otherwise.
 *
 * Read at call time rather than at module load, so the mode follows the
 * environment the request actually runs in.
 */
export function getPaymentProvider(): PaymentProvider {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  // Half-configured is not configured: one key without the other would fail at
  // the provider, after the customer had been told their order was placed.
  if (keyId && keySecret) return createRazorpayProvider(keyId, keySecret);

  return demoProvider;
}
