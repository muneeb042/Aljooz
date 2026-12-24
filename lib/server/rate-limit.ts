import { NextResponse } from 'next/server';

/**
 * A small fixed-window limit, held in memory.
 *
 * Each server instance counts for itself, so on a host that runs several this
 * slows a flood rather than stopping it. Put the host's own firewall limit in
 * front of `/api/` as well before the store takes real payments.
 */
const WINDOW_MS = 60_000;
const MAX_TRACKED = 5_000;

const windows = new Map<string, { count: number; resetAt: number }>();

/** The caller's address, as the hosting proxy reports it. */
function callerOf(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() || 'unknown';
}

/** Returns a 429 once the caller passes `limit` requests a minute, otherwise null. */
export function rateLimit(request: Request, scope: string, limit: number): NextResponse | null {
  const now = Date.now();
  const key = `${scope}:${callerOf(request)}`;
  const current = windows.get(key);

  if (!current || current.resetAt <= now) {
    if (windows.size >= MAX_TRACKED) {
      for (const [entry, { resetAt }] of windows) if (resetAt <= now) windows.delete(entry);
      if (windows.size >= MAX_TRACKED) windows.clear();
    }
    windows.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return null;
  }

  current.count += 1;
  if (current.count <= limit) return null;

  return NextResponse.json(
    { error: 'Too many attempts. Please wait a minute and try again.' },
    { status: 429, headers: { 'retry-after': String(Math.ceil((current.resetAt - now) / 1000)) } },
  );
}

/** Test helper: forget every caller. */
export function resetRateLimits(): void {
  windows.clear();
}
