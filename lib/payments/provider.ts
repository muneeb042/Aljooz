import { adminEmails, hasDatabase, isTestMode } from '@/lib/orders/config';
import { razorpayKeys } from './razorpay';

/**
 * - 'demo': no keys. Nothing is saved and nothing is charged.
 * - 'test': a trial copy. Orders are saved, and paid with Razorpay's test keys
 *   or, without them, a stand-in.
 * - 'live': orders are saved and customers are charged.
 * - 'closed': keys are set, but the store has not been opened, or a payment
 *   could not be honoured.
 */
export type CheckoutMode = 'demo' | 'test' | 'live' | 'closed';

export function getCheckoutMode(): CheckoutMode {
  const keys = razorpayKeys();
  // A live key on a trial copy would charge someone for a pretend order.
  if (isTestMode()) return !keys || keys.test ? 'test' : 'closed';
  if (!keys) return 'demo';
  // A test key on the real store would hand out goods for pretend money.
  return process.env.PAYMENTS_MODE === 'live' && !keys.test && missingForLive().length === 0
    ? 'live'
    : 'closed';
}

/**
 * Settings the store must have before it takes real money, by name. Without
 * any one of these a paid order would be lost, unseen or never confirmed.
 */
export function missingForLive(): string[] {
  const missing: string[] = [];
  if (!hasDatabase()) missing.push('DATABASE_URL');
  if (!process.env.RAZORPAY_WEBHOOK_SECRET?.trim()) missing.push('RAZORPAY_WEBHOOK_SECRET');
  if (!process.env.RESEND_API_KEY?.trim()) missing.push('RESEND_API_KEY');
  if (adminEmails().length === 0) missing.push('ORDER_ADMIN_EMAILS');
  return missing;
}
