import { business } from '@/content/business';

export interface EmailMessage {
  to: string[];
  subject: string;
  text: string;
  html: string;
}

/** Whether a mail service is set up. */
export const canSendEmail = () => Boolean(process.env.RESEND_API_KEY);

/**
 * Sends one email through Resend. `key` makes a repeat harmless: Resend
 * answers a second request with the same key without sending again.
 */
export async function sendEmail(message: EmailMessage, key?: string): Promise<void> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'content-type': 'application/json',
      ...(key ? { 'idempotency-key': key } : {}),
    },
    body: JSON.stringify({
      from: process.env.ORDER_EMAIL_FROM || `${business.name} <orders@aljooz.com>`,
      reply_to: business.email,
      ...message,
    }),
    signal: AbortSignal.timeout(4_000),
  });
  // The status only. The answer can repeat the customer's address.
  if (!response.ok) throw new Error(`mail service answered ${response.status}`);
}
