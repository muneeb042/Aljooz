import { z } from 'zod';
import { MAX_QUANTITY_PER_LINE } from '@/lib/cart/reducer';

/**
 * Checkout validation.
 *
 * The same schema runs in the browser, for field-level messages as the form is
 * filled, and again in the route handler — the client copy is a courtesy, the
 * server copy is the one that decides.
 */

/** Indian mobile numbers are ten digits opening 6–9. */
export const INDIAN_PHONE = /^[6-9]\d{9}$/;

/** Six digits; no Indian PIN code begins with zero. */
export const INDIAN_PINCODE = /^[1-9]\d{5}$/;

export const PAYMENT_METHODS = ['upi', 'card', 'netbanking', 'wallet', 'cod'] as const;

export const PAYMENT_METHOD_LABELS: Record<(typeof PAYMENT_METHODS)[number], string> = {
  upi: 'UPI',
  card: 'Card',
  netbanking: 'Net banking',
  wallet: 'Wallet',
  cod: 'Cash on delivery',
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

const required = (label: string) => z.string().trim().min(1, `${label} is required.`);

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter your full name.')
    .max(60, 'Name must be 60 characters or fewer.'),
  phone: z
    .string()
    .trim()
    .regex(INDIAN_PHONE, 'Enter a 10-digit Indian mobile number.'),
  email: z.string().trim().pipe(z.email('Enter a valid email address.')),
  address1: required('Address'),
  address2: z.string().trim().max(120, 'Keep this line to 120 characters.').optional(),
  city: required('City'),
  state: required('State'),
  pincode: z.string().trim().regex(INDIAN_PINCODE, 'Enter a valid 6-digit PIN code.'),
  paymentMethod: z.enum(PAYMENT_METHODS),
  notes: z.string().trim().max(500, 'Keep delivery notes to 500 characters.').optional(),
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
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z
          .number()
          .int('Quantity must be a whole number.')
          .positive('Quantity must be at least one.')
          .max(MAX_QUANTITY_PER_LINE, `A single line may hold at most ${MAX_QUANTITY_PER_LINE}.`),
      }),
    )
    .min(1, 'Your cart is empty.'),
});

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

/**
 * One message per bad field, keyed to hang straight off the matching input.
 *
 * `strip` removes a wrapper path — the route validates `{ customer, lines }`,
 * but the form's inputs are named `fullName`, not `customer.fullName`, and a
 * message keyed to a name no input carries is a message nobody sees.
 */
export function fieldErrors(
  result: z.ZodSafeParseResult<unknown>,
  options: { strip?: string } = {},
): Record<string, string> {
  if (result.success) return {};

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
