import { isTestMode } from '@/lib/orders/config';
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
 * False until the browser half of Razorpay exists: its checkout window, a
 * server-side signature check, a webhook, and somewhere to save the order.
 *
 * Creating a Razorpay order is not taking a payment. Without those pieces the
 * keys alone would show "Order placed" to someone who was never charged, so
 * while this is false a store with keys configured refuses to check out.
 */
export const LIVE_PAYMENTS_READY: boolean = false;

/**
 * 'closed' means keys are configured but payment cannot be verified yet.
 * 'test' saves orders and pretends to pay for them; see `isTestMode`.
 */
export type CheckoutMode = 'demo' | 'test' | 'live' | 'closed';

export function getCheckoutMode(): CheckoutMode {
  if (isTestMode()) return 'test';
  const { mode } = getPaymentProvider();
  return mode === 'live' && !LIVE_PAYMENTS_READY ? 'closed' : mode;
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
