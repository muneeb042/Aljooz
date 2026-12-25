'use client';

import { useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/cart/context';
import { meetsMinimumOrder, amountToMinimumOrder, MINIMUM_ORDER_VALUE } from '@/lib/cart/totals';
import {
  checkoutSchema,
  fieldErrors,
  INDIAN_STATES,
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  type CheckoutInput,
} from '@/lib/validation/checkout';
import { saveLastOrder } from '@/lib/checkout/last-order';
import { CartSummary } from '@/components/cart/CartSummary';
import { DemoModeNotice, TestModeNotice } from './DemoModeNotice';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatINR } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import type { Order } from '@/lib/commerce/types';

/** Every field is a string here; the schema is what turns blanks into absent. */
interface Values {
  fullName: string;
  phone: string;
  email: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: CheckoutInput['paymentMethod'];
  notes: string;
}

const FORM_ID = 'checkout-form';

const EMPTY: Values = {
  fullName: '',
  phone: '',
  email: '',
  address1: '',
  address2: '',
  city: '',
  state: '',
  pincode: '',
  paymentMethod: 'upi',
  notes: '',
};

/**
 * Checkout.
 *
 * The same zod schema validates here and again in the route handler; this copy
 * exists to put a message next to the field, not to be trusted. No card
 * details are collected — in live mode Razorpay's own hosted checkout takes
 * them, and in demo mode there is nothing to take.
 */
export function CheckoutForm({ paymentMode }: { paymentMode: 'live' | 'demo' | 'test' }) {
  const router = useRouter();
  const { view, totals, clear, hydrated } = useCart();

  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  // Kept across a dropped connection, so pressing the button again returns the
  // order that may already exist. Any edit or answer from the server retires it.
  const attemptKey = useRef<string | null>(null);
  const paymentGroup = useId();

  function set<K extends keyof Values>(field: K, value: Values[K]) {
    attemptKey.current = null;
    setValues((current) => ({ ...current, [field]: value }));
    // Clear the message as soon as the customer starts fixing the field.
    if (errors[field as string]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[field as string];
        return next;
      });
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = checkoutSchema.safeParse({
      ...values,
      address2: values.address2 || undefined,
      notes: values.notes || undefined,
    });

    if (!parsed.success) {
      const found = fieldErrors(parsed);
      const count = Object.keys(found).length;
      setErrors(found);
      // Moving focus to the first bad field is not an announcement: it says
      // what is wrong there and nothing about the rest of the form. The live
      // region carries the count, so a screen-reader user knows how much is
      // left before they start working through it.
      setFormError(
        count === 1
          ? 'One field needs attention before we can place the order.'
          : `${count} fields need attention before we can place the order.`,
      );
      focusFirstError(formRef.current, Object.keys(found));
      return;
    }

    setSubmitting(true);
    attemptKey.current ??= newAttemptKey();
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          customer: parsed.data,
          idempotencyKey: attemptKey.current,
          // Ids and quantities only — the server prices the order itself.
          lines: view.map(({ productId, variantId, quantity }) => ({
            productId,
            variantId,
            quantity,
          })),
        }),
      });

      const payload: {
        ok?: boolean;
        order?: Order;
        /** Where a saved order is paid for. The cart is kept until it is. */
        next?: string;
        error?: string;
        fields?: Record<string, string>;
      } = await response.json().catch(() => ({}));

      attemptKey.current = null;

      if (response.ok && payload.next) {
        // A full load, not a page swap: only that page's own headers let
        // Razorpay's window open.
        window.location.assign(payload.next);
        return;
      }

      if (!response.ok || !payload.order) {
        if (payload.fields) {
          setErrors(payload.fields);
          focusFirstError(formRef.current, Object.keys(payload.fields));
        }
        setFormError(payload.error ?? 'Something went wrong. Please try again.');
        setSubmitting(false);
        return;
      }

      saveLastOrder(payload.order);
      clear();
      router.push('/checkout/confirmation');
    } catch {
      setFormError('We could not reach the store. Check your connection and try again.');
      setSubmitting(false);
    }
  }

  if (!hydrated) {
    return (
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <div className="space-y-4" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-16" />
          ))}
        </div>
        <Skeleton className="h-64" />
        <p className="sr-only" role="status">
          Loading checkout.
        </p>
      </div>
    );
  }

  if (view.length === 0) {
    return (
      <div className="bg-rose px-6 py-20 text-center">
        <h2 className="font-display text-2xl text-ink">There is nothing to check out</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink">
          Your cart is empty. Add something from the range and it will appear here.
        </p>
        <Button href="/shop" size="lg" className="mt-7">
          Go to the shop
        </Button>
      </div>
    );
  }

  // Someone can reach /checkout directly, or leave a tab open while emptying
  // the cart in another. The form is not rendered at all below the minimum —
  // filling in an address that cannot be submitted is wasted effort.
  if (!meetsMinimumOrder(totals)) {
    const shortfall = amountToMinimumOrder(totals.subtotal - totals.discount);
    return (
      <div className="bg-rose px-6 py-20 text-center">
        <h2 className="font-display text-2xl text-ink">
          Minimum order value is {formatINR(MINIMUM_ORDER_VALUE)}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink">
          {shortfall === null
            ? 'Your cart is below the minimum for checkout.'
            : `Your cart comes to ${formatINR(totals.subtotal - totals.discount)}. Add ${formatINR(shortfall)} more and you can place the order.`}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button href="/shop" size="lg">
            Continue shopping
          </Button>
          <Button href="/cart" variant="secondary" size="lg">
            Back to cart
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
      <form
        id={FORM_ID}
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        className="space-y-10"
      >
        {paymentMode === 'demo' ? <DemoModeNotice /> : null}
        {paymentMode === 'test' ? <TestModeNotice /> : null}

        <fieldset>
          <legend className="font-display text-xl text-ink">Contact</legend>
          <p className="mt-1 text-sm text-muted">
            Used for the order confirmation and delivery updates, nothing else.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Input
              label="Full name"
              name="fullName"
              autoComplete="name"
              required
              value={values.fullName}
              error={errors.fullName}
              onChange={(event) => set('fullName', event.target.value)}
              wrapperClassName="sm:col-span-2"
            />
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={values.email}
              error={errors.email}
              onChange={(event) => set('email', event.target.value)}
            />
            <Input
              label="Mobile"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              hint="10-digit Indian number."
              value={values.phone}
              error={errors.phone}
              onChange={(event) => set('phone', event.target.value)}
            />
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display text-xl text-ink">Delivery address</legend>
          <p className="mt-1 text-sm text-muted">AL-JOOZ delivers across India.</p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Input
              label="Address"
              name="address1"
              autoComplete="address-line1"
              required
              value={values.address1}
              error={errors.address1}
              onChange={(event) => set('address1', event.target.value)}
              wrapperClassName="sm:col-span-2"
            />
            <Input
              label="Apartment, landmark (optional)"
              name="address2"
              autoComplete="address-line2"
              value={values.address2}
              error={errors.address2}
              onChange={(event) => set('address2', event.target.value)}
              wrapperClassName="sm:col-span-2"
            />
            <Input
              label="City"
              name="city"
              autoComplete="address-level2"
              required
              value={values.city}
              error={errors.city}
              onChange={(event) => set('city', event.target.value)}
            />
            <Select
              label="State"
              name="state"
              autoComplete="address-level1"
              required
              value={values.state}
              error={errors.state}
              onChange={(event) => set('state', event.target.value)}
            >
              <option value="">Select a state</option>
              {INDIAN_STATES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </Select>
            <Input
              label="PIN code"
              name="pincode"
              inputMode="numeric"
              autoComplete="postal-code"
              required
              value={values.pincode}
              error={errors.pincode}
              onChange={(event) => set('pincode', event.target.value)}
            />
          </div>

          <Textarea
            label="Delivery notes (optional)"
            name="notes"
            rows={3}
            value={values.notes}
            error={errors.notes}
            onChange={(event) => set('notes', event.target.value)}
            wrapperClassName="mt-5"
          />
        </fieldset>

        <fieldset>
          <legend className="font-display text-xl text-ink">Payment</legend>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {paymentMode === 'demo'
              ? 'Recorded with the order. No card or UPI details are collected anywhere on this site.'
              : 'Card and UPI details are entered on the payment provider’s own secure page, never here.'}
          </p>
          <div role="radiogroup" aria-label="Payment method" className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {PAYMENT_METHODS.map((method) => {
              const id = `${paymentGroup}-${method}`;
              return (
                <div key={method}>
                  <input
                    type="radio"
                    id={id}
                    name="paymentMethod"
                    value={method}
                    checked={values.paymentMethod === method}
                    onChange={() => set('paymentMethod', method)}
                    className="peer sr-only"
                  />
                  <label
                    htmlFor={id}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 border px-4 py-3.5 text-sm transition-colors',
                      'border-line hover:border-ink',
                      'peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper',
                      'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full border border-current"
                    />
                    {PAYMENT_METHOD_LABELS[method]}
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>

        {/* The live region stays mounted and empty. A `role="alert"` element
            that appears at the same moment as its text is unreliably announced
            — several screen readers only read content that changes inside a
            region already in the accessibility tree. */}
        <div role="alert">
          {formError ? (
            <p className="border-l-2 border-red-700 bg-red-700/5 px-4 py-3 text-sm text-red-800">
              {formError}
            </p>
          ) : null}
        </div>

        <Button type="submit" size="lg" fullWidth disabled={submitting} className="lg:hidden">
          {submitting ? 'Placing order…' : `Place order · ${formatINR(totals.total)}`}
        </Button>
      </form>

      <CartSummary
        totals={totals}
        provisionalPricing={view.some((line) => line.variant.isDemoPricing)}
        className="lg:sticky lg:top-24"
      >
        <div className="space-y-3">
          {/* Outside the form, associated with it natively rather than by script. */}
          <Button
            type="submit"
            form={FORM_ID}
            size="lg"
            fullWidth
            disabled={submitting}
            className="hidden lg:inline-flex"
          >
            {submitting ? 'Placing order…' : 'Place order'}
          </Button>
          <ul className="space-y-1 text-sm text-muted">
            {view.map((line) => (
              <li key={line.key} className="flex justify-between gap-3">
                <span className="truncate">
                  {line.product.name} · {line.variant.label} × {line.quantity}
                </span>
                <span className="shrink-0 tabular-nums">{formatINR(line.lineTotal)}</span>
              </li>
            ))}
          </ul>
        </div>
      </CartSummary>
    </div>
  );
}

function newAttemptKey(): string {
  // `randomUUID` exists only on https and localhost.
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}

/** Puts the cursor on the first thing that needs correcting. */
function focusFirstError(form: HTMLFormElement | null, fields: string[]) {
  if (!form || fields.length === 0) return;
  const order = Array.from(form.elements) as HTMLElement[];
  const first = order.find(
    (element) => 'name' in element && fields.includes((element as HTMLInputElement).name),
  );
  first?.focus();
}
