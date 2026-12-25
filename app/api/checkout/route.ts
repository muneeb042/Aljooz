import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { repo } from '@/lib/commerce/local';
import { resolveCartLines } from '@/lib/cart/resolve';
import { computeTotals, meetsMinimumOrder, MINIMUM_ORDER_VALUE } from '@/lib/cart/totals';
import { checkoutRequestSchema, fieldErrors, type CheckoutRequest } from '@/lib/validation/checkout';
import { demoOrderId } from '@/lib/payments/demo';
import { getCheckoutMode } from '@/lib/payments/provider';
import { lineKey } from '@/lib/cart/reducer';
import { formatINR } from '@/lib/utils/format';
import { rateLimit } from '@/lib/server/rate-limit';
import { onceForKey } from '@/lib/server/recent-orders';
import { getDb } from '@/lib/db';
import { placeOrder } from '@/lib/orders/store';
import type { CartLine, CartLineView, Order } from '@/lib/commerce/types';

const REQUESTS_PER_MINUTE = 10;

/** Names the unpaid order this browser left, so ordering again frees its packs. */
const OPEN_ORDER_COOKIE = 'aljooz_open_order';

/** Repeated lines for one pack are one line, so no limit can be split around. */
function mergeLines(lines: CheckoutRequest['lines']): CartLine[] {
  const merged = new Map<string, CartLine>();
  for (const line of lines) {
    const key = lineKey(line.productId, line.variantId);
    const existing = merged.get(key);
    if (existing) existing.quantity += line.quantity;
    else merged.set(key, { ...line, key });
  }
  return [...merged.values()];
}

/** The refusal when there are fewer packs than were asked for. */
function shortOf(lines: CartLineView[], available: (line: CartLineView) => number) {
  const named = lines.map((line) => {
    const pack = `${line.product.name} (${line.variant.label})`;
    return available(line) > 0 ? `${pack}: up to ${available(line)} per order` : `${pack}: sold out`;
  });
  return NextResponse.json(
    {
      error: `Please change these in your cart. ${named.join('. ')}.`,
      unavailable: lines.map((line) => ({
        productId: line.productId,
        variantId: line.variantId,
        available: Math.max(0, available(line)),
      })),
    },
    { status: 409 },
  );
}

/**
 * Order creation.
 *
 * Every price is looked up again here. The browser sends product ids, variant
 * ids and quantities — never an amount — so a tampered total buys nothing.
 *
 * In demo mode nothing is saved, and the response says `mode: 'demo'` so the
 * confirmation page can say plainly that no payment was taken and nothing will
 * be dispatched. Otherwise the order is saved with its packs held, and the
 * customer goes on to its own page to pay. See `CheckoutMode`.
 */
export async function POST(request: Request) {
  const limited = rateLimit(request, 'checkout', REQUESTS_PER_MINUTE);
  if (limited) return limited;

  const mode = getCheckoutMode();
  if (mode === 'closed') {
    return NextResponse.json(
      { error: 'Online ordering is not open yet. Nothing has been charged.' },
      { status: 503 },
    );
  }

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

  const { customer, idempotencyKey } = parsed.data;
  const lines = mergeLines(parsed.data.lines);
  const resolved = resolveCartLines(repo.getProducts(), lines);

  // Something sent is no longer in the catalogue: a stale tab, or a cart from
  // before a product was withdrawn. Never place a shorter order than was asked.
  if (resolved.length < lines.length) {
    const found = new Set(resolved.map((line) => line.key));
    return NextResponse.json(
      {
        error: 'An item in your cart is no longer sold. Please remove it and try again.',
        missing: lines
          .filter((line) => !found.has(line.key))
          .map(({ productId, variantId }) => ({ productId, variantId })),
      },
      { status: 409 },
    );
  }

  // Saved orders are checked against counted stock instead, below.
  const unavailable =
    mode !== 'demo' ? [] : resolved.filter((line) => line.variant.inventory < line.quantity);
  if (unavailable.length > 0) return shortOf(unavailable, (line) => line.variant.inventory);

  const totals = computeTotals(resolved);

  // Enforced here as well as in the browser. The client guard is a courtesy;
  // this is the one that holds against a stale tab or a hand-rolled POST.
  if (!meetsMinimumOrder(totals)) {
    return NextResponse.json(
      { error: `Minimum order value is ${formatINR(MINIMUM_ORDER_VALUE)}.` },
      { status: 409 },
    );
  }

  if (mode !== 'demo') {
    const db = getDb();
    try {
      if (!db) throw new Error('no database');
      const jar = await cookies();
      const placed = await placeOrder(db, {
        lines: resolved,
        totals,
        customer,
        mode,
        idempotencyKey,
        replacesToken: jar.get(OPEN_ORDER_COOKIE)?.value,
      });
      if (!placed.ok) {
        const left = new Map(placed.short.map((entry) => [entry.variantId, entry.available]));
        return shortOf(
          resolved.filter((line) => left.has(line.variantId)),
          (line) => left.get(line.variantId) ?? 0,
        );
      }
      const { order } = placed;
      jar.set(OPEN_ORDER_COOKIE, order.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/checkout',
        maxAge: 60 * 60,
      });
      return NextResponse.json({ ok: true, next: `/checkout/order/${order.token}` });
    } catch (error) {
      // The message only: a database error's details can hold the row itself.
      console.error('[checkout] saving failed:', error instanceof Error ? error.message : '');
      return NextResponse.json(
        { error: 'We could not save your order. Nothing has been charged. Please try again.' },
        { status: 502 },
      );
    }
  }

  const placed = await onceForKey(idempotencyKey, async () => {
    const receipt = `AJ-${Date.now().toString(36).toUpperCase()}`;
    const order: Order = {
      id: demoOrderId(),
      lines,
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
      notes: customer.notes,
      mode,
      createdAt: new Date().toISOString(),
    };
    return { order, receipt };
  });

  return NextResponse.json({ ok: true, ...placed });
}
