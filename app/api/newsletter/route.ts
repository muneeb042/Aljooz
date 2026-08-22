import { NextResponse } from 'next/server';

/**
 * Newsletter subscription.
 *
 * Forwards to NEWSLETTER_ENDPOINT when one is configured. Without it the route
 * accepts the address and does nothing — it never claims a subscription was
 * created with a provider that does not exist.
 */
export async function POST(request: Request) {
  let email: unknown;
  try {
    ({ email } = await request.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }

  const endpoint = process.env.NEWSLETTER_ENDPOINT;
  if (!endpoint) {
    return NextResponse.json({ ok: true, mode: 'demo' });
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) throw new Error(`Provider responded ${response.status}`);
    return NextResponse.json({ ok: true, mode: 'live' });
  } catch {
    return NextResponse.json({ error: 'Could not subscribe right now.' }, { status: 502 });
  }
}
