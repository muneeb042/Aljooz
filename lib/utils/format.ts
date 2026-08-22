import type { Size } from '@/lib/commerce/types';

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

/** Whole rupees with Indian digit grouping: 125000 -> "₹1,25,000". */
export function formatINR(rupees: number): string {
  return `₹${inr.format(Math.round(rupees))}`;
}

export function formatSize(size: Size): string {
  if (size.unit === 'piece') {
    return `${size.value} ${size.value === 1 ? 'piece' : 'pieces'}`;
  }
  return `${size.value} ${size.unit}`;
}

/** "33% off" — only ever shown when a compare-at price is genuinely higher. */
export function discountPercent(price: number, compareAtPrice?: number): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
