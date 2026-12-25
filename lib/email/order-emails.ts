import { business } from '@/content/business';
import { siteUrl } from '@/lib/seo/site';
import { formatINR } from '@/lib/utils/format';
import { addressLines } from '@/lib/orders/format';
import type { EmailKind, SavedOrder } from '@/lib/orders/types';

/**
 * The four emails an order can send.
 *
 * Each is written once as plain blocks and rendered twice, as text and as
 * HTML, so the two can never say different things.
 */
type Block = string | { heading: string; lines: string[] } | { rows: [string, string][] } | { link: string; label: string };

export const EMAIL_LABELS: Record<EmailKind, string> = {
  customer_paid: 'Order received, to the customer',
  shop_paid: 'New order, to the shop',
  customer_shipped: 'Order shipped, to the customer',
  customer_refunded: 'Refund, to the customer',
};

const items = (order: SavedOrder): Block => ({
  rows: [
    ...order.lines.map((line): [string, string] => [
      `${line.name}, ${line.label} × ${line.quantity}`,
      formatINR(line.line_total),
    ]),
    ...(order.discount > 0 ? [['Discount', `-${formatINR(order.discount)}`] as [string, string]] : []),
    ['Delivery', formatINR(order.shipping)],
    ['Total', formatINR(order.total)],
  ],
});

const firstName = (order: SavedOrder) => order.full_name.split(/\s+/)[0];
const help = `Questions? Reply to this email or call ${business.phone}.`;

function compose(
  kind: EmailKind,
  order: SavedOrder,
  amount: number | null,
): { subject: string; blocks: Block[] } {
  const deliverTo: Block = { heading: 'Delivering to', lines: addressLines(order) };

  switch (kind) {
    case 'customer_paid':
      return {
        subject: `We have your order ${order.number}`,
        blocks: [
          `Thank you, ${firstName(order)}. Your payment has reached us and we will pack your order next.`,
          items(order),
          deliverTo,
          'We will email you again when it ships.',
          help,
        ],
      };
    case 'shop_paid':
      return {
        subject: order.stock_short
          ? `Order ${order.number} is paid, but stock is short`
          : `New order ${order.number}, ${formatINR(order.total)}`,
        blocks: [
          order.stock_short
            ? 'This order was paid after its packs had gone to someone else. Refund it in Razorpay, or call the customer.'
            : 'A new order is paid and ready to pack.',
          items(order),
          deliverTo,
          ...(order.notes ? [{ heading: 'Note from the customer', lines: [order.notes] }] : []),
          { link: `${siteUrl}/orders/${order.number}`, label: 'Open the order' },
        ],
      };
    case 'customer_shipped':
      return {
        subject: `Your order ${order.number} is on its way`,
        blocks: [
          `Good news, ${firstName(order)}. Your order has left Budgam.`,
          {
            rows: [
              ['Courier', order.courier ?? ''],
              ['Tracking number', order.tracking_number ?? ''],
            ],
          },
          deliverTo,
          help,
        ],
      };
    case 'customer_refunded':
      return {
        subject: `Your refund for order ${order.number}`,
        blocks: [
          // Refunds are recorded as a running total, so a second one says so.
          `${firstName(order)}, we have refunded ${formatINR(amount ?? order.refunded_amount)} in all on order ${order.number}.`,
          'It goes back to the account or card you paid with, usually within 5 to 7 working days.',
          help,
        ],
      };
  }
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toText(block: Block): string {
  if (typeof block === 'string') return block;
  if ('heading' in block) return [block.heading, ...block.lines].join('\n');
  if ('rows' in block) return block.rows.map(([name, value]) => `${name}: ${value}`).join('\n');
  return `${block.label}: ${block.link}`;
}

function toHtml(block: Block): string {
  if (typeof block === 'string') return `<p style="margin:0 0 20px">${escapeHtml(block)}</p>`;
  if ('heading' in block) {
    return `<p style="margin:0 0 20px"><strong>${escapeHtml(block.heading)}</strong><br>${block.lines
      .map(escapeHtml)
      .join('<br>')}</p>`;
  }
  if ('rows' in block) {
    const cell = 'padding:8px 0;border-bottom:1px solid #e6d3da;vertical-align:top';
    return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 20px;border-collapse:collapse">${block.rows
      .map(
        ([name, value]) =>
          `<tr><td style="${cell}">${escapeHtml(name)}</td><td align="right" style="${cell};padding-left:16px">${escapeHtml(value)}</td></tr>`,
      )
      .join('')}</table>`;
  }
  return `<p style="margin:0 0 20px"><a href="${escapeHtml(block.link)}" style="display:inline-block;background:#4a0d2b;color:#ffffff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">${escapeHtml(block.label)}</a></p>`;
}

export function renderLetter(subject: string, blocks: Block[]) {
  const signature = `${business.name}, ${business.address.line1}, ${business.address.line2}, ${business.address.state} ${business.address.pincode}`;
  return {
    subject,
    text: [...blocks.map(toText), signature].join('\n\n'),
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#f6eef1"><div style="max-width:560px;margin:0 auto;background:#ffffff;color:#2e0f1f;font:16px/1.5 Arial,Helvetica,sans-serif"><div style="background:#4a0d2b;color:#ffffff;padding:18px 24px;font-size:22px;font-weight:bold">${business.name}</div><div style="padding:24px"><h1 style="margin:0 0 20px;font-size:22px;color:#4a0d2b">${escapeHtml(subject)}</h1>${blocks
      .map(toHtml)
      .join('')}<p style="margin:0;color:#75505f;font-size:14px">${escapeHtml(signature)}</p></div></div></body></html>`,
  };
}

export function renderOrderEmail(kind: EmailKind, order: SavedOrder, amount: number | null = null) {
  const { subject, blocks } = compose(kind, order, amount);
  return order.mode === 'test'
    ? renderLetter(`[Test] ${subject}`, ['This is a test order. No money moved and nothing will be sent.', ...blocks])
    : renderLetter(subject, blocks);
}
