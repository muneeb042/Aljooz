import { after } from 'next/server';
import { getDb } from '@/lib/db';
import { deliverEmails } from '@/lib/email/outbox';
import { getOrder } from '@/lib/orders/store';
import { isWebhookSignature, type RazorpayPayment } from '@/lib/payments/razorpay';
import { applyPayment, trySync } from '@/lib/payments/sync';

/**
 * Razorpay's messages to the store: payments, failures and refunds.
 *
 * Anything but a 2xx within five seconds is sent again, so the order is written
 * before answering and the emails go after. Repeats and any order of arrival
 * are fine; see `applyPayment`.
 */
export async function POST(request: Request) {
  const db = getDb();
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!db || !secret) return new Response('Not set up', { status: 503 });

  // Signed over the exact bytes, so this is read as text and parsed only after.
  const body = await request.text();
  if (!isWebhookSignature(secret, body, request.headers.get('x-razorpay-signature') ?? '')) {
    return new Response('Bad signature', { status: 400 });
  }

  const payment = readPayment(body);
  // Something this store has no use for. Accepted, or it would come back all day.
  if (!payment?.order_id) return new Response('Ignored');

  try {
    await applyPayment(db, payment);
    const order = await getOrder(db, 'provider_order_id', payment.order_id);
    if (order) {
      after(() =>
        payment.status === 'authorized' ? trySync(db, order) : deliverEmails(db, order.id),
      );
    }
    return new Response('OK');
  } catch (error) {
    console.error('[razorpay] message failed:', error instanceof Error ? error.message : 'unknown');
    return new Response('Try again', { status: 500 });
  }
}

function readPayment(body: string): RazorpayPayment | null {
  try {
    const entity = JSON.parse(body)?.payload?.payment?.entity;
    return entity && typeof entity.id === 'string' && Number.isInteger(entity.amount) ? entity : null;
  } catch {
    return null;
  }
}
