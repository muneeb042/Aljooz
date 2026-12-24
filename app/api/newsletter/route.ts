import { NextResponse } from 'next/server';
import { rateLimit } from '@/lib/server/rate-limit';

const REQUESTS_PER_MINUTE = 5;

/**
 * Newsletter subscription.
 *
 * Forwards to NEWSLETTER_ENDPOINT. Without one the footer does not show the
 * form, and a direct request is refused: accepting an address and dropping it
 * would tell someone they are on a list that does not exist.
 */
export async function POST(request: Request) {
  const limited = rateLimit(request, 'newsletter', REQUESTS_PER_MINUTE);
  if (limited) return limited;

  const endpoint = process.env.NEWSLETTER_ENDPOINT;
  if (!endpoint) {
    return NextResponse.json({ error: 'The newsletter is not running yet.' }, { status: 503 });
  }

  let email: unknown;
  try {
    ({ email } = await request.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) throw new Error(`Provider responded ${response.status}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[newsletter] provider failed', error);
    return NextResponse.json({ error: 'Could not subscribe right now.' }, { status: 502 });
  }
}
