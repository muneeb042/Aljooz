import { describe, it, expect } from 'vitest';
import { formatINR, formatSize, discountPercent } from '@/lib/utils/format';

describe('formatINR', () => {
  it('renders whole rupees with Indian digit grouping', () => {
    expect(formatINR(899)).toBe('₹899');
    expect(formatINR(1250)).toBe('₹1,250');
    expect(formatINR(125000)).toBe('₹1,25,000');
  });

  it('never renders paise', () => {
    expect(formatINR(899.6)).toBe('₹900');
  });
});

describe('formatSize', () => {
  it('renders a variant size label', () => {
    expect(formatSize({ value: 500, unit: 'g' })).toBe('500 g');
    expect(formatSize({ value: 1, unit: 'kg' })).toBe('1 kg');
    expect(formatSize({ value: 200, unit: 'ml' })).toBe('200 ml');
  });

  it('pluralises pieces', () => {
    expect(formatSize({ value: 1, unit: 'piece' })).toBe('1 piece');
    expect(formatSize({ value: 4, unit: 'piece' })).toBe('4 pieces');
  });
});

describe('discountPercent', () => {
  it('returns null without a genuine compare-at price', () => {
    expect(discountPercent(899)).toBeNull();
    expect(discountPercent(899, 899)).toBeNull();
    expect(discountPercent(899, 500)).toBeNull();
  });

  it('rounds the saving', () => {
    expect(discountPercent(750, 1000)).toBe(25);
  });
});
