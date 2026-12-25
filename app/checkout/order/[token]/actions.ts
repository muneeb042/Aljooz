'use server';

import { revalidatePath } from 'next/cache';
import { getDb } from '@/lib/db';
import { deliverEmails } from '@/lib/email/outbox';
import {
  getOrder,
  recordPaid,
  recordPaymentFailed,
  renewHold,
  setProviderOrder,
} from '@/lib/orders/store';
import { isPaymentSignature, razorpayKeys } from '@/lib/payments/razorpay';
import { ensureRazorpayOrder, trySync } from '@/lib/payments/sync';
import { paymentWindow } from '@/lib/payments/window';

const SOLD_OUT = 'Something in this order has sold out since. Go back to your cart to change it.';

/** What Razorpay's window is opened with. The key id is public by design; the secret stays here. */
export interface PaymentDetails {
  key: string;
  orderId: string;
  /** Paise, as Razorpay counts. */
  amount: number;
  number: string;
  prefill: { name: string; email: string; contact: string };
  /** Seconds until the window closes itself, before the packs are let go. */
  timeout: number;
}

export type StartResult = { details: PaymentDetails } | { error: string } | { settled: true };

export async function startPayment(token: string): Promise<StartResult> {
  const db = getDb();
  const keys = razorpayKeys();
  const order = db ? await getOrder(db, 'token', String(token)) : null;
  if (!db || !keys || !order) return { error: 'We could not find this order. Please contact us.' };
  if (order.status !== 'awaiting') return { settled: true };
  if (paymentWindow(order) !== 'razorpay') return { error: 'This order can’t be paid here.' };

  if (!(await renewHold(db, order.token))) return { error: SOLD_OUT };
  try {
    const orderId = await ensureRazorpayOrder(db, keys, order);
    const held = (await getOrder(db, 'id', order.id))!.hold_expires_at;
    return {
      details: {
        key: keys.keyId,
        orderId,
        amount: order.total * 100,
        number: order.number,
        prefill: { name: order.full_name, email: order.email, contact: `+91${order.phone}` },
        timeout: Math.floor((held.getTime() - Date.now()) / 1000) - 60,
      },
    };
  } catch (error) {
    console.error('[payments] start failed:', error instanceof Error ? error.message : 'unknown');
    return { error: 'We could not reach the payment service. Nothing was charged. Please try again.' };
  }
}

/**
 * The browser says it paid. The signature shows that Razorpay agrees, and then
 * Razorpay is asked, since a payment counts only once it is captured.
 */
export async function confirmPayment(
  token: string,
  payment: { paymentId: string; signature: string },
): Promise<{ paid: boolean }> {
  const db = getDb();
  const keys = razorpayKeys();
  const order = db ? await getOrder(db, 'token', String(token)) : null;
  if (!db || !keys || !order?.provider_order_id) return { paid: false };

  const genuine = isPaymentSignature(keys, {
    orderId: order.provider_order_id,
    paymentId: String(payment?.paymentId),
    signature: String(payment?.signature),
  });
  if (!genuine) {
    console.error('[payments] a payment with a wrong signature was refused');
    return { paid: false };
  }

  await trySync(db, order);
  const now = await getOrder(db, 'id', order.id);
  revalidatePath(`/checkout/order/${order.token}`);
  return { paid: Boolean(now?.paid_at) };
}

export interface TestPayState {
  error?: string;
}

/** Stands in for Razorpay on a trial copy without keys. Does nothing anywhere else. */
export async function testPayAction(_: TestPayState, form: FormData): Promise<TestPayState> {
  const db = getDb();
  const token = String(form.get('token') ?? '');
  const order = db ? await getOrder(db, 'token', token) : null;
  if (!db || !order || paymentWindow(order) !== 'stand-in') {
    return { error: 'Test payments are off here.' };
  }

  const providerOrderId = order.provider_order_id ?? `test_${order.token}`;
  if (!order.provider_order_id) await setProviderOrder(db, order.id, providerOrderId);

  const intent = form.get('intent');
  if (intent === 'expire') {
    await db.query(`update orders set hold_expires_at = now() where id = $1 and status = 'awaiting'`, [
      order.id,
    ]);
  } else if (intent === 'fail') {
    await recordPaymentFailed(db, providerOrderId);
  } else {
    // 'late' is a payment that began before the hold ran out, so it skips the
    // check and may find the packs gone.
    if (intent !== 'late' && order.status === 'awaiting' && !(await renewHold(db, token))) {
      return { error: SOLD_OUT };
    }
    await recordPaid(db, {
      providerOrderId,
      paymentId: `testpay_${order.token.slice(0, 12)}`,
      amount: order.total,
    });
    await deliverEmails(db, order.id);
  }
  revalidatePath(`/checkout/order/${token}`);
  return {};
}
