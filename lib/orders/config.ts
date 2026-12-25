
/** How long an unpaid order keeps its packs from other customers. */
export const HOLD_MINUTES = 30;

/** Whether there is anywhere to save an order. */
export const hasDatabase = () => Boolean(process.env.DATABASE_URL);

/**
 * Test mode: orders are saved, and no payment for them is real.
 *
 * Never on the production site, whatever its settings say. A customer there
 * must not meet a button that pretends to pay.
 */
export function isTestMode(): boolean {
  return (
    process.env.PAYMENTS_MODE === 'test' &&
    process.env.VERCEL_ENV !== 'production' &&
    hasDatabase()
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
