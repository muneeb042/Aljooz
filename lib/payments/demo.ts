/**
 * An order reference for a store with no payment credentials.
 *
 * No money is taken and nothing is placed with anyone. The `demo_` prefix means
 * it can never be mistaken for a real reference, in a screenshot, a support
 * email or a log.
 */
export function demoOrderId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return `demo_${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}
