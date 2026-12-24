/**
 * Orders answered in the last few minutes, by idempotency key, so a double
 * click or a retry after a dropped connection gets the same order back.
 *
 * In memory, and so per instance. Once orders are saved in a database, a unique
 * index on the key does this properly and this file can go.
 */
const KEEP_MS = 10 * 60_000;
const MAX_KEPT = 1_000;

const recent = new Map<string, { response: Promise<unknown>; expiresAt: number }>();

export function onceForKey<T>(key: string | undefined, create: () => Promise<T>): Promise<T> {
  if (!key) return create();

  const now = Date.now();
  const existing = recent.get(key);
  if (existing && existing.expiresAt > now) return existing.response as Promise<T>;

  // Oldest first: a Map iterates in insertion order.
  for (const [entry, { expiresAt }] of recent) {
    if (expiresAt > now && recent.size < MAX_KEPT) break;
    recent.delete(entry);
  }

  const response = create();
  recent.set(key, { response, expiresAt: now + KEEP_MS });
  // A failure is not an order. Forget it, so the customer can try again.
  response.catch(() => recent.delete(key));
  return response;
}
