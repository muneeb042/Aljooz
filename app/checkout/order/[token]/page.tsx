import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ClearCartOnce } from '@/components/checkout/ClearCartOnce';
import { TestModeNotice } from '@/components/checkout/DemoModeNotice';
import { RazorpayPayment } from '@/components/checkout/RazorpayPayment';
import { TestPayment } from '@/components/checkout/TestPayment';
import { OrderLines } from '@/components/orders/OrderLines';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { business } from '@/content/business';
import { getDb } from '@/lib/db';
import { isTestMode } from '@/lib/orders/config';
import { addressLines } from '@/lib/orders/format';
import { getOrder } from '@/lib/orders/store';
import { trySync } from '@/lib/payments/sync';
import { paymentWindow } from '@/lib/payments/window';
import type { SavedOrder } from '@/lib/orders/types';
import { buildMetadata } from '@/lib/seo/metadata';
import { formatINR } from '@/lib/utils/format';

export const metadata: Metadata = buildMetadata({
  title: 'Your order',
  description: 'Your AL-JOOZ order.',
  path: '/checkout',
  noIndex: true,
  follow: false,
});

export const dynamic = 'force-dynamic';

function message(order: SavedOrder, expired: boolean): { title: string; body: string } {
  switch (order.status) {
    case 'awaiting':
      if (expired) {
        return {
          title: 'This order was not paid',
          body: 'We held it for 30 minutes. You can still pay if everything in it is in stock.',
        };
      }
      return order.payment_failed_at
        ? {
            title: 'The payment did not go through',
            body: 'Nothing was charged. Your order is still held, so you can try again.',
          }
        : { title: 'Pay for your order', body: 'We are holding these for you for 30 minutes.' };
    case 'paid':
    case 'packed':
      return order.stock_short
        ? {
            title: 'We have your payment',
            body: 'Something in your order sold out just before it arrived. We will call you to sort it out or refund you in full.',
          }
        : {
            title: `Thank you, ${order.full_name.split(/\s+/)[0]}.`,
            body: 'Your order is paid. We will email you when it ships.',
          };
    case 'shipped':
      return {
        title: 'Your order is on its way',
        body: `${order.courier}, tracking number ${order.tracking_number}.`,
      };
    case 'refunded':
      return {
        title: 'Your order was refunded',
        body: `${formatINR(order.refunded_amount)} is going back to the account or card you paid with, usually within 5 to 7 working days.`,
      };
  }
}

export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const db = getDb();
  const { token } = await params;
  let order = db ? await getOrder(db, 'token', token) : null;
  if (!db || !order) notFound();
  if (order.status === 'awaiting') {
    // Someone who paid and reloaded must not be asked to pay again.
    await trySync(db, order);
    order = (await getOrder(db, 'token', token)) ?? order;
  }

  const expired = order.hold_expires_at <= new Date();
  const { title, body } = message(order, expired);
  const testing = isTestMode() && order.mode === 'test';
  const payWith = order.status === 'awaiting' ? paymentWindow(order) : null;

  return (
    <Container size="narrow" className="py-10 sm:py-16">
      {order.paid_at ? <ClearCartOnce orderKey={order.token.slice(0, 12)} /> : null}
      <p className="text-sm text-accent">Order {order.number}</p>
      <h1 className="mt-2 font-display text-3xl leading-tight text-ink sm:text-4xl">{title}</h1>
      <p className="mt-3 text-base text-muted">{body}</p>
      {testing ? <TestModeNotice className="mt-6" /> : null}
      {payWith === 'razorpay' ? (
        <RazorpayPayment token={order.token} total={formatINR(order.total)} testing={testing} />
      ) : null}
      {payWith === 'stand-in' ? (
        <TestPayment token={order.token} total={formatINR(order.total)} expired={expired} />
      ) : null}

      <section aria-labelledby="order-items" className="mt-10">
        <h2 id="order-items" className="font-display text-xl text-ink">
          What you ordered
        </h2>
        <OrderLines order={order} />
      </section>

      <section aria-labelledby="order-address" className="mt-10">
        <h2 id="order-address" className="font-display text-xl text-ink">
          Delivering to
        </h2>
        <address className="mt-3 whitespace-pre-line not-italic text-muted">
          {addressLines(order).join('\n')}
        </address>
      </section>

      <p className="mt-10 text-sm text-muted">
        Questions? Call {business.phone} and give your order number, {order.number}.
      </p>
      <Button href={order.status === 'awaiting' ? '/cart' : '/shop'} variant="secondary" size="lg" className="mt-6">
        {order.status === 'awaiting' ? 'Back to cart' : 'Continue shopping'}
      </Button>
    </Container>
  );
}
