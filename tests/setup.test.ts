import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils/cn';

describe('cn', () => {
  it('joins truthy class names', () => {
    expect(cn('a', false, null, 'b')).toBe('a b');
  });

  it('returns an empty string when everything is falsy', () => {
    expect(cn(false, undefined, null)).toBe('');
  });
});
