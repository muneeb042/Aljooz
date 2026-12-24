import * as z from 'zod/mini';
import { MAX_QUANTITY_PER_LINE } from '@/lib/cart/reducer';

/**
 * Checkout validation.
 *
 * The same schema runs in the browser, for field-level messages as the form is
 * filled, and again in the route handler — the client copy is a courtesy, the
 * server copy is the one that decides.
 *
 * Built on `zod/mini` rather than `zod`, because this file is the only reason
 * the browser downloads a validation library at all and the full build cost
 * about 68 kB over the wire on `/checkout` — the page where a slow load is
 * most expensive. The `.check()` form is the same validator with a smaller
 * surface; every message below is unchanged.
 */

/** Indian mobile numbers are ten digits opening 6–9. */
export const INDIAN_PHONE = /^[6-9]\d{9}$/;

/** Six digits; no Indian PIN code begins with zero. */
export const INDIAN_PINCODE = /^[1-9]\d{5}$/;

export const PAYMENT_METHODS = ['upi', 'card', 'netbanking', 'wallet'] as const;

export const PAYMENT_METHOD_LABELS: Record<(typeof PAYMENT_METHODS)[number], string> = {
  upi: 'UPI',
  card: 'Card',
  netbanking: 'Net banking',
  wallet: 'Wallet',
};

/** States and union territories, for the address select. */
export const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

/** Longest an address line or city may be. Real ones are far shorter. */
const MAX_LINE = 120;

/** One request can hold every pack in the range and still sit below this. */
export const MAX_ORDER_LINES = 50;

const required = (label: string) =>
  z
    .string()
    .check(
      z.trim(),
      z.minLength(1, `${label} is required.`),
      z.maxLength(MAX_LINE, `Keep ${label.toLowerCase()} to ${MAX_LINE} characters.`),
    );

/**
 * People type their number the way they say it: "98123 45678", "+91 98123-45678",
 * "098123 45678". All three are the same ten digits.
 */
export function normalisePhone(value: string): string {
  const digits = value.replace(/[\s().-]/g, '');
  return digits.replace(/^(?:\+91|0091|91(?=\d{10}$)|0(?=\d{10}$))/, '');
}

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .check(
      z.trim(),
      z.minLength(2, 'Enter your full name.'),
      z.maxLength(60, 'Name must be 60 characters or fewer.'),
    ),
  phone: z
    .string()
    .check(z.overwrite(normalisePhone), z.regex(INDIAN_PHONE, 'Enter a 10-digit Indian mobile number.')),
  email: z.pipe(
    z.string().check(z.trim(), z.maxLength(254, 'Enter a valid email address.')),
    z.email('Enter a valid email address.'),
  ),
  address1: required('Address'),
  address2: z.optional(
    z.string().check(z.trim(), z.maxLength(120, 'Keep this line to 120 characters.')),
  ),
  city: required('City'),
  state: z.enum(INDIAN_STATES, 'Select a state.'),
  pincode: z
    .string()
    .check(z.trim(), z.regex(INDIAN_PINCODE, 'Enter a valid 6-digit PIN code.')),
  paymentMethod: z.enum(PAYMENT_METHODS),
  notes: z.optional(
    z.string().check(z.trim(), z.maxLength(500, 'Keep delivery notes to 500 characters.')),
  ),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

/**
 * What the browser sends. The lines carry ids and quantities only — every
 * price is looked up again server-side, so a tampered total buys nothing.
 */
export const checkoutRequestSchema = z.object({
  customer: checkoutSchema,
  lines: z
    .array(
      z.object({
        productId: z.string().check(z.minLength(1)),
        variantId: z.string().check(z.minLength(1)),
        quantity: z
          .number()
          .check(
            z.int('Quantity must be a whole number.'),
            z.positive('Quantity must be at least one.'),
            z.maximum(
              MAX_QUANTITY_PER_LINE,
              `A single line may hold at most ${MAX_QUANTITY_PER_LINE}.`,
            ),
          ),
      }),
    )
    .check(
      z.minLength(1, 'Your cart is empty.'),
      z.maxLength(MAX_ORDER_LINES, 'That is more items than one order can hold.'),
    ),
  /**
   * One key per attempt to order, made by the browser. Sending the same key
   * again returns the first order instead of creating a second.
   */
  idempotencyKey: z.optional(z.string().check(z.regex(/^[\w-]{8,64}$/))),
});

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

/**
 * One message per bad field, keyed to hang straight off the matching input.
 *
 * `strip` removes a wrapper path — the route validates `{ customer, lines }`,
 * but the form's inputs are named `fullName`, not `customer.fullName`, and a
 * message keyed to a name no input carries is a message nobody sees.
 */
/**
 * All this function reads out of a parse result, spelled out rather than
 * imported. `zod/mini` does not re-export a safe-parse result type, and the
 * structural version says plainly what the contract is.
 */
export interface ParseFailure {
  success: boolean;
  error?: { issues: readonly { path: readonly PropertyKey[]; message: string }[] };
}

export function fieldErrors(
  result: ParseFailure,
  options: { strip?: string } = {},
): Record<string, string> {
  if (result.success || !result.error) return {};

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    let field = issue.path.join('.');
    if (options.strip && field.startsWith(options.strip)) {
      field = field.slice(options.strip.length);
    }
    // First message wins: it is the one describing the most specific failure.
    if (field && !(field in errors)) errors[field] = issue.message;
  }
  return errors;
}
