import type { Db } from '@/lib/db';
import { deliverEmails } from '@/lib/email/outbox';
import {
  getOrder,
  listUnsettled,
  recordPaid,
  recordPaymentFailed,
  recordRefund,
  setProviderOrder,
} from '@/lib/orders/store';
import type { SavedOrder } from '@/lib/orders/types';
import {
  capturePayment,
  createRazorpayOrder,
  fetchPayments,
  razorpayKeys,
  type RazorpayKeys,
  type RazorpayPayment,
} from './razorpay';

/* ---------------------------------------------------------------------------
 * What Razorpay says, written to the order.
 *
 * News of a payment comes three ways: Razorpay's message to the server (the
 * webhook), the customer's browser, and asking Razorpay. All three end in
 * `applyPayment`, which is safe to repeat, so it never matters which is first
 * or whether one of them is missing.
 * ------------------------------------------------------------------------- */

export async function applyPayment(db: Db, payment: RazorpayPayment) {
  const providerOrderId = payment.order_id;
  if (!providerOrderId) return;

  if (payment.status === 'failed') return recordPaymentFailed(db, providerOrderId);
  // Also skips the automatic refund of a payment that was never accepted.
  if (!payment.captured) return;

  const paid = () =>
    recordPaid(db, { providerOrderId, paymentId: payment.id, amount: payment.amount / 100 });
  const refunded = (payment.amount_refunded ?? 0) / 100;
  const refund = () =>
    recordRefund(db, { providerOrderId, paymentId: payment.id, refundedTotal: refunded });

  if (refunded >= payment.amount / 100) {
    // Refund first, so nobody is thanked for a payment already given back.
    await refund();
    await paid();
  } else {
    await paid();
    if (refunded > 0) await refund();
  }
}

/** Asks Razorpay where an order stands, and sends whatever emails follow. */
export async function syncOrder(db: Db, order: SavedOrder): Promise<void> {
  const keys = razorpayKeys();
  // Orders paid with the trial stand-in are nothing to Razorpay.
  if (!keys || !order.provider_order_id?.startsWith('order_')) return;

  for (const payment of await fetchPayments(keys, order.provider_order_id)) {
    await applyPayment(db, await settle(keys, order, payment));
  }
  await deliverEmails(db, order.id);
}

/** Accepts an approved payment for an order that is still waiting for one. */
async function settle(keys: RazorpayKeys, order: SavedOrder, payment: RazorpayPayment) {
  if (payment.status !== 'authorized' || order.status !== 'awaiting') return payment;
  try {
    return await capturePayment(keys, payment);
  } catch {
    // Usually Razorpay accepting it by itself in the same moment. The next look
    // finds it accepted.
    return payment;
  }
}

/** The same, for a page that has to load even when Razorpay is down. */
export async function trySync(db: Db, order: SavedOrder): Promise<void> {
  try {
    await syncOrder(db, order);
  } catch (error) {
    console.error('[payments] sync failed:', error instanceof Error ? error.message : 'unknown');
  }
}

/**
 * A safety net under the webhook. Someone who paid and closed the window leaves
 * an order that still reads unpaid; opening the orders page finds it.
 */
export async function syncUnsettled(db: Db): Promise<void> {
  if (!razorpayKeys()) return;
  await Promise.all((await listUnsettled(db)).map((order) => trySync(db, order)));
}

/** The Razorpay order to pay against, made once however often it is asked for. */
export async function ensureRazorpayOrder(
  db: Db,
  keys: RazorpayKeys,
  order: SavedOrder,
): Promise<string> {
  if (order.provider_order_id) return order.provider_order_id;
  const made = await createRazorpayOrder(keys, { amount: order.total, receipt: order.number });
  if (await setProviderOrder(db, order.id, made)) return made;
  // Two presses at once. The other one's is saved, and only that one can be
  // matched to a payment, so this one is left unused.
  return (await getOrder(db, 'id', order.id))!.provider_order_id!;
}
