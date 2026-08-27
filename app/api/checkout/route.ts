import { NextResponse } from 'next/server';
import { repo } from '@/lib/commerce/local';
import { resolveCartLines } from '@/lib/cart/resolve';
import { computeTotals, meetsMinimumOrder, MINIMUM_ORDER_VALUE } from '@/lib/cart/totals';
import { checkoutRequestSchema, fieldErrors } from '@/lib/validation/checkout';
import { getPaymentProvider } from '@/lib/payments/provider';
import { lineKey } from '@/lib/cart/reducer';
import { formatINR } from '@/lib/utils/format';
import type { Order } from '@/lib/commerce/types';

/**
 * Order creation.
 *
 * Every price is looked up again here. The browser sends product ids, variant
 * ids and quantities — never an amount — so a tampered total buys nothing.
 *
 * Without Razorpay credentials the demo provider answers, and the response
 * says `mode: 'demo'` so the confirmation page can say plainly that no payment
 * was taken and nothing will be dispatched.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = checkoutRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Some details need correcting.',
        // Keyed to the form's own input names, so each message can be shown
        // beside the field it belongs to.
        fields: fieldErrors(parsed, { strip: 'customer.' }),
      },
      { status: 400 },
    );
  }

  const { customer, lines } = parsed.data;

  const resolved = resolveCartLines(
    repo.getProducts(),
    lines.map((line) => ({ ...line, key: lineKey(line.productId, line.variantId) })),
  );

  // Everything sent was unknown to the catalogue — a stale tab, or a cart from
  // before a product was withdrawn.
  if (resolved.length === 0) {
    return NextResponse.json(
      { error: 'None of the items in your cart are available any more.' },
      { status: 409 },
    );
  }

  const unavailable = resolved.filter((line) => line.variant.inventory < line.quantity);
  if (unavailable.length > 0) {
    return NextResponse.json(
      {
        error: 'Some items are no longer available in that quantity.',
        unavailable: unavailable.map((line) => ({
          productId: line.productId,
          variantId: line.variantId,
          available: Math.max(0, line.variant.inventory),
        })),
      },
      { status: 409 },
    );
  }

  const totals = computeTotals(resolved);

  // Enforced here as well as in the browser. The client guard is a courtesy;
  // this is the one that holds against a stale tab or a hand-rolled POST.
  if (!meetsMinimumOrder(totals)) {
    return NextResponse.json(
      { error: `Minimum order value is ${formatINR(MINIMUM_ORDER_VALUE)}.` },
      { status: 409 },
    );
  }

  const receipt = `AJ-${Date.now().toString(36).toUpperCase()}`;
  const provider = getPaymentProvider();

  let payment;
  try {
    payment = await provider.createOrder({
      amount: totals.total,
      currency: 'INR',
      receipt,
    });
  } catch {
    // Deliberately vague to the customer, because the detail is a provider
    // error they can do nothing with.
    return NextResponse.json(
      { error: 'We could not start the payment. Please try again in a moment.' },
      { status: 502 },
    );
  }

  const order: Order = {
    id: payment.orderId,
    lines: resolved.map(({ key, productId, variantId, quantity }) => ({
      key,
      productId,
      variantId,
      quantity,
    })),
    totals,
    address: {
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email,
      address1: customer.address1,
      address2: customer.address2,
      city: customer.city,
      state: customer.state,
      pincode: customer.pincode,
    },
    paymentMethod: customer.paymentMethod,
    mode: payment.mode,
    createdAt: new Date().toISOString(),
  };

  return NextResponse.json({ ok: true, order, receipt });
}
