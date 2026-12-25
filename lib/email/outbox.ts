import type { Db } from '@/lib/db';
import { getOrder } from '@/lib/orders/store';
import { notifyEmails } from '@/lib/orders/config';
import type { SavedEmail } from '@/lib/orders/types';
import { canSendEmail, sendEmail } from './send';
import { renderOrderEmail } from './order-emails';

export const MAX_ATTEMPTS = 5;

/**
 * Sends the emails that are written down and not yet sent, for one order or
 * for all of them.
 *
 * Each is claimed before it is sent, so two requests at once cannot send it
 * twice. A claim left behind by a server that stopped is taken up again after
 * two minutes. Never throws: a payment must not fail because an email did.
 */
export async function deliverEmails(db: Db, orderId: string | null = null, now = new Date()) {
  // Left waiting rather than failed, so they go out once a service is set up.
  if (!canSendEmail()) return;

  try {
    const claimed = await db.query<SavedEmail>(
      `update emails set status = 'sending', attempts = attempts + 1, claimed_at = $2
        where id in (
          select id from emails
           where ($1::bigint is null or order_id = $1::bigint)
             and (status = 'pending'
               or (status = 'failed' and attempts < $3)
               or (status = 'sending' and claimed_at < $4))
           order by id limit 10 for update skip locked)
        returning *`,
      [orderId, now, MAX_ATTEMPTS, new Date(now.getTime() - 120_000)],
    );

    await Promise.all(
      claimed.map(async (email) => {
        try {
          const order = await getOrder(db, 'id', email.order_id);
          if (!order) return;
          // A test order's address is made up, and may well be a stranger's.
          const toShop = email.kind === 'shop_paid' || order.mode === 'test';
          const to = toShop ? notifyEmails() : [order.email];
          if (to.length === 0) throw new Error('nobody is set to hear about new orders');
          await sendEmail(
            { to, ...renderOrderEmail(email.kind, order, email.amount) },
            // The order's token keeps keys apart between a trial and the real store.
            `order-email-${order.token}-${email.id}`,
          );
          await db.query(`update emails set status = 'sent', sent_at = $2 where id = $1`, [
            email.id,
            now,
          ]);
        } catch (error) {
          console.error(
            `[email] ${email.kind} ${email.id} failed:`,
            error instanceof Error ? error.message : 'unknown',
          );
          await db.query(`update emails set status = 'failed' where id = $1`, [email.id]);
        }
      }),
    );
  } catch (error) {
    console.error('[email] delivery failed', error instanceof Error ? error.message : 'unknown');
  }
}

/** Gives an email that ran out of tries a fresh start. */
export async function retryEmails(db: Db, orderId: string) {
  await db.query(
    `update emails set status = 'pending', attempts = 0 where order_id = $1 and status = 'failed'`,
    [orderId],
  );
  await deliverEmails(db, orderId);
}
