import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OrderActions } from '@/components/orders/OrderActions';
import { OrderLines } from '@/components/orders/OrderLines';
import { OrdersNav } from '@/components/orders/OrdersNav';
import { StatusBadge } from '@/components/orders/StatusBadge';
import { Button } from '@/components/ui/Button';
import { EMAIL_LABELS, renderOrderEmail } from '@/lib/email/order-emails';
import { canSendEmail } from '@/lib/email/send';
import { isTestMode } from '@/lib/orders/config';
import { addressLines, formatWhen } from '@/lib/orders/format';
import { requireAdmin } from '@/lib/orders/session';
import { trySync } from '@/lib/payments/sync';
import { getOrder, listEmails } from '@/lib/orders/store';
import type { SavedEmail } from '@/lib/orders/types';
import { formatINR } from '@/lib/utils/format';
import { PAYMENT_METHOD_LABELS } from '@/lib/validation/checkout';

function emailState(email: SavedEmail): string {
  if (email.status === 'sent' && email.sent_at) return `Sent ${formatWhen(email.sent_at)}`;
  if (email.status === 'failed') return 'Could not be sent';
  return canSendEmail() ? 'Sending' : 'Waiting for email to be set up';
}

export default async function OrderDetailPage({ params }: { params: Promise<{ number: string }> }) {
  const db = await requireAdmin();
  const { number } = await params;
  const saved = await getOrder(db, 'number', number);
  if (!saved) notFound();
  // Shows a refund made in Razorpay a moment ago, whether or not its message came.
  await trySync(db, saved);
  const order = (await getOrder(db, 'number', number)) ?? saved;
  const emails = await listEmails(db, order.id);

  const history: [string, Date | null][] = [
    ['Ordered', order.created_at],
    ['Payment failed', order.payment_failed_at],
    ['Paid', order.paid_at],
    ['Packed', order.packed_at],
    ['Shipped', order.shipped_at],
    ['Refunded', order.refunded_at],
  ];
  const facts: [string, string | null][] = [
    ...history.map(([name, at]): [string, string | null] => [name, at && formatWhen(at)]),
    ['Pays by', PAYMENT_METHOD_LABELS[order.payment_method]],
    ['Razorpay payment', order.payment_id],
    ['Razorpay order', order.payment_id ? order.provider_order_id : null],
    ['Refunded so far', order.refunded_amount > 0 ? formatINR(order.refunded_amount) : null],
    ['Courier', order.courier],
    ['Tracking number', order.tracking_number],
  ];

  return (
    <>
      <OrdersNav current="orders" />
      <Link href="/orders" className="mt-4 inline-flex h-11 items-center text-muted hover:underline">
        ← All orders
      </Link>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="font-display text-3xl text-ink">{order.number}</h1>
        <StatusBadge order={order} now={new Date()} />
        {order.mode === 'test' ? <span className="text-sm text-muted">Test order</span> : null}
      </div>

      {order.attention ? <p className="mt-4 bg-tint px-5 py-4 text-ink">{order.attention}</p> : null}
      {order.stock_short ? (
        <p className="mt-4 bg-tint px-5 py-4 text-ink">
          This was paid after its packs had gone to someone else. Refund it in Razorpay, or call the
          customer. If you have the packs after all, correct the stock count and mark it as packed.
        </p>
      ) : null}

      <OrderActions
        number={order.number}
        status={order.status}
        needsSettling={Boolean(order.attention)}
        canTestRefund={
          isTestMode() &&
          Boolean(order.payment_id?.startsWith('testpay_')) &&
          order.status !== 'refunded'
        }
        emailsFailed={emails.some((email) => email.status === 'failed')}
      />

      <section aria-labelledby="send-to" className="mt-8">
        <h2 id="send-to" className="font-display text-xl text-ink">
          Send to
        </h2>
        <address className="mt-2 whitespace-pre-line break-words not-italic text-ink">
          {addressLines(order).join('\n')}
        </address>
        <p className="mt-1 break-words text-muted">{order.email}</p>
        {order.notes ? (
          <p className="mt-3 whitespace-pre-line break-words bg-paper-deep px-5 py-4 text-ink">
            Note: {order.notes}
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button href={`tel:+91${order.phone}`} variant="secondary">
            Call
          </Button>
          <Button href={`https://wa.me/91${order.phone}`} variant="secondary" target="_blank" rel="noreferrer">
            WhatsApp
          </Button>
        </div>
      </section>

      <section aria-labelledby="items" className="mt-10">
        <h2 id="items" className="font-display text-xl text-ink">
          Items
        </h2>
        <OrderLines order={order} />
      </section>

      <section aria-labelledby="history" className="mt-10">
        <h2 id="history" className="font-display text-xl text-ink">
          History
        </h2>
        <dl className="mt-3 space-y-1.5">
          {facts
            .filter(([, value]) => value)
            .map(([name, value]) => (
              <div key={name} className="flex justify-between gap-4">
                <dt className="text-muted">{name}</dt>
                <dd className="min-w-0 break-words text-right text-ink">{value}</dd>
              </div>
            ))}
        </dl>
      </section>

      {emails.length > 0 ? (
        <section aria-labelledby="emails" className="mt-10">
          <h2 id="emails" className="font-display text-xl text-ink">
            Emails
          </h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {emails.map((email) => {
              const letter = renderOrderEmail(email.kind, order, email.amount);
              return (
                <li key={email.id}>
                  <details>
                    <summary className="cursor-pointer py-3 text-ink">
                      {EMAIL_LABELS[email.kind]}
                      <span className="block text-sm text-muted">{emailState(email)}</span>
                    </summary>
                    <div className="mb-4 bg-paper-deep p-5">
                      <p className="font-semibold text-ink">{letter.subject}</p>
                      <p className="mt-3 whitespace-pre-line break-words text-text">{letter.text}</p>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </>
  );
}
