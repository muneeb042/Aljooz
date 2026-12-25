import type { SavedOrder } from '@/lib/orders/types';
import { getCheckoutMode } from './provider';
import { razorpayKeys } from './razorpay';

/**
 * How this order can be paid here, or null when it can't.
 *
 * An order keeps the kind of payment it started with. One from before the test
 * keys were added stays with the stand-in, and a trial order is never charged
 * by the real store.
 */
export function paymentWindow(order: SavedOrder): 'razorpay' | 'stand-in' | null {
  const mode = getCheckoutMode();
  if (mode !== order.mode) return null;
  const startedWithStandIn = order.provider_order_id?.startsWith('test_') ?? false;
  if (razorpayKeys() && !startedWithStandIn) return 'razorpay';
  return mode === 'test' ? 'stand-in' : null;
}
