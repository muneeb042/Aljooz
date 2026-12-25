import { hasDatabase, isTestMode } from '@/lib/orders/config';
import { razorpayKeys } from './razorpay';

/**
 * False until the store may take real money: Razorpay tried with test keys, a
 * mail service, real stock counts and the rest of "Required before real launch"
 * in the README. While it is false, live keys close the checkout.
 */
export const LIVE_PAYMENTS_READY: boolean = false;

/**
 * - 'demo': no keys. Nothing is saved and nothing is charged.
 * - 'test': a trial copy. Orders are saved, and paid with Razorpay's test keys
 *   or, without them, a stand-in.
 * - 'live': orders are saved and customers are charged.
 * - 'closed': keys are set, but a payment could not be honoured.
 */
export type CheckoutMode = 'demo' | 'test' | 'live' | 'closed';

export function getCheckoutMode(): CheckoutMode {
  const keys = razorpayKeys();
  // A live key on a trial copy would charge someone for a pretend order.
  if (isTestMode()) return !keys || keys.test ? 'test' : 'closed';
  if (!keys) return 'demo';
  // A test key on the real store would hand out goods for pretend money.
  return LIVE_PAYMENTS_READY && !keys.test && hasDatabase() ? 'live' : 'closed';
}
