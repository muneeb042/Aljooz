
/** How long an unpaid order keeps its packs from other customers. */
export const HOLD_MINUTES = 30;

/**
 * Test mode: orders are saved and a stand-in takes the place of Razorpay.
 *
 * Never on the production site, whatever its settings say. A customer there
 * must not meet a button that pretends to pay.
 */
export function isTestMode(): boolean {
  return (
    process.env.PAYMENTS_MODE === 'test' &&
    process.env.VERCEL_ENV !== 'production' &&
    Boolean(process.env.DATABASE_URL)
  );
}

function list(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}

/** Who may sign in to the orders page. */
export const adminEmails = () => list(process.env.ORDER_ADMIN_EMAILS);

/** Who is told about a new order. Whoever may open the orders page, unless set. */
export function notifyEmails(): string[] {
  const named = list(process.env.ORDER_NOTIFY_EMAILS);
  return named.length > 0 ? named : adminEmails();
}
