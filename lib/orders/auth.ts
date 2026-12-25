import { createHash, randomBytes, randomInt } from 'node:crypto';
import type { Db, Queryable } from '@/lib/db';
import { canSendEmail, sendEmail } from '@/lib/email/send';
import { renderLetter } from '@/lib/email/order-emails';
import { adminEmails, isTestMode } from './config';

/* ---------------------------------------------------------------------------
 * Signing in to the orders page.
 *
 * No passwords. A named address gets a six-digit code that works once, for ten
 * minutes and five guesses. The browser then keeps a random token, and the
 * database keeps only its hash, so a copy of the database opens nothing.
 * ------------------------------------------------------------------------- */

const CODE_MINUTES = 10;
const CODE_GUESSES = 5;
const CODES_PER_WINDOW = 3;
const WINDOW_MINUTES = 15;
export const SESSION_DAYS = 14;

const minutes = (now: Date, count: number) => new Date(now.getTime() + count * 60_000);
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const normalise = (email: string) => email.trim().toLowerCase();

/**
 * Sends a code if the address may sign in. The answer is the same either way,
 * so the form never says who runs the shop.
 *
 * On a trial copy with no mail service the code comes back to be shown on the
 * page. `isTestMode` can never be true in production.
 */
export async function requestCode(
  db: Db,
  address: string,
  now = new Date(),
): Promise<{ shownCode?: string }> {
  const email = normalise(address);
  if (!adminEmails().includes(email)) return {};

  const code = await db.tx(async (q) => {
    // One request at a time for an address, so the limit cannot be raced past.
    await q.query('select pg_advisory_xact_lock(hashtext($1))', [`login:${email}`]);
    const [{ recent }] = await q.query<{ recent: number }>(
      'select count(*)::int as recent from login_codes where email = $1 and created_at > $2',
      [email, minutes(now, -WINDOW_MINUTES)],
    );
    if (recent >= CODES_PER_WINDOW) return null;

    const fresh = String(randomInt(1_000_000)).padStart(6, '0');
    await q.query('delete from login_codes where created_at < $1', [minutes(now, -24 * 60)]);
    await q.query('delete from admin_sessions where expires_at < $1', [now]);
    await q.query(
      'insert into login_codes (email, code_hash, created_at, expires_at) values ($1, $2, $3, $4)',
      [email, hash(`${email}:${fresh}`), now, minutes(now, CODE_MINUTES)],
    );
    return fresh;
  });
  if (!code) return {};

  if (canSendEmail()) {
    try {
      await sendEmail({
        to: [email],
        ...renderLetter('Your code for the orders page', [
          `${code} is your code. It works once, for ${CODE_MINUTES} minutes.`,
          'If you did not ask for it, ignore this email.',
        ]),
      });
    } catch (error) {
      console.error('[orders] sign-in email failed:', error instanceof Error ? error.message : '');
    }
    return {};
  }
  return isTestMode() ? { shownCode: code } : {};
}

/** Returns a session token for a right code, otherwise null. */
export async function signIn(
  db: Db,
  address: string,
  code: string,
  now = new Date(),
): Promise<string | null> {
  const email = normalise(address);
  if (!adminEmails().includes(email)) return null;

  return db.tx(async (q) => {
    const [latest] = await q.query<{
      id: string;
      code_hash: string;
      attempts: number;
      used: boolean;
      expires_at: Date;
    }>('select * from login_codes where email = $1 order by id desc limit 1 for update', [email]);
    if (!latest || latest.used || latest.expires_at <= now || latest.attempts >= CODE_GUESSES) {
      return null;
    }

    const right = latest.code_hash === hash(`${email}:${code.replace(/\s/g, '')}`);
    await q.query('update login_codes set attempts = attempts + 1, used = $2 where id = $1', [
      latest.id,
      right,
    ]);
    if (!right) return null;

    const token = randomBytes(32).toString('base64url');
    await q.query('insert into admin_sessions (token_hash, email, expires_at) values ($1, $2, $3)', [
      hash(token),
      email,
      minutes(now, SESSION_DAYS * 24 * 60),
    ]);
    return token;
  });
}

/** Who a session belongs to. Taking an address off the list ends it at once. */
export async function sessionEmail(
  db: Queryable,
  token: string | undefined,
  now = new Date(),
): Promise<string | null> {
  if (!token) return null;
  const [session] = await db.query<{ email: string }>(
    'select email from admin_sessions where token_hash = $1 and expires_at > $2',
    [hash(token), now],
  );
  return session && adminEmails().includes(session.email) ? session.email : null;
}

export async function signOut(db: Queryable, token: string) {
  await db.query('delete from admin_sessions where token_hash = $1', [hash(token)]);
}
