'use server';

import { revalidatePath } from 'next/cache';
import { getDb } from '@/lib/db';
import { deliverEmails } from '@/lib/email/outbox';
import { isTestMode } from '@/lib/orders/config';
import { getOrder, recordPaid, recordPaymentFailed, renewHold } from '@/lib/orders/store';

export interface TestPayState {
  error?: string;
}

/** Stands in for Razorpay on a trial copy. Does nothing anywhere else. */
export async function testPayAction(_: TestPayState, form: FormData): Promise<TestPayState> {
  const db = getDb();
  if (!db || !isTestMode()) return { error: 'Test payments are off here.' };

  const token = String(form.get('token') ?? '');
  const order = await getOrder(db, 'token', token);
  if (!order?.provider_order_id || order.mode !== 'test') return { error: 'Order not found.' };

  const intent = form.get('intent');
  if (intent === 'expire') {
    await db.query(`update orders set hold_expires_at = now() where id = $1 and status = 'awaiting'`, [
      order.id,
    ]);
  } else if (intent === 'fail') {
    await recordPaymentFailed(db, order.provider_order_id);
  } else {
    // 'late' is a payment that began before the hold ran out, so it skips the
    // check and may find the packs gone.
    if (intent !== 'late' && order.status === 'awaiting' && !(await renewHold(db, token))) {
      return { error: 'Something in this order has sold out since. Go back to your cart to change it.' };
    }
    await recordPaid(db, {
      providerOrderId: order.provider_order_id,
      paymentId: `testpay_${order.token.slice(0, 12)}`,
      amount: order.total,
    });
    await deliverEmails(db, order.id);
  }
  revalidatePath(`/checkout/order/${token}`);
  return {};
}
