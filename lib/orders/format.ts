import type { SavedOrder } from './types';

const when = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Kolkata',
});

/** "25 Dec, 1:05 pm", in India wherever the server is. */
export const formatWhen = (date: Date) => when.format(date);

export function addressLines(order: SavedOrder): string[] {
  return [
    order.full_name,
    order.address1,
    order.address2,
    `${order.city}, ${order.state} ${order.pincode}`,
    `+91 ${order.phone}`,
  ].filter((line): line is string => Boolean(line));
}

export type StatusTone = 'todo' | 'done' | 'quiet';

/** The seller's word for where an order stands. */
export function sellerStatus(order: SavedOrder, now: Date): { label: string; tone: StatusTone } {
  switch (order.status) {
    case 'awaiting':
      return order.hold_expires_at > now
        ? { label: 'Waiting for payment', tone: 'quiet' }
        : { label: 'Not paid', tone: 'quiet' };
    case 'paid':
      return order.stock_short
        ? { label: 'Paid, not enough stock', tone: 'todo' }
        : { label: 'Paid, to pack', tone: 'todo' };
    case 'packed':
      return { label: 'Packed, to ship', tone: 'todo' };
    case 'shipped':
      return { label: 'Shipped', tone: 'done' };
    case 'refunded':
      return { label: 'Refunded', tone: 'quiet' };
  }
}
