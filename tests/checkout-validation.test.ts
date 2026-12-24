import { describe, it, expect } from 'vitest';
import {
  checkoutSchema,
  checkoutRequestSchema,
  fieldErrors,
  INDIAN_STATES,
  MAX_ORDER_LINES,
  PAYMENT_METHODS,
} from '@/lib/validation/checkout';

const valid = {
  fullName: 'Ayesha Khan',
  phone: '9812345678',
  email: 'a@example.com',
  address1: '12 Boulevard Road',
  city: 'Srinagar',
  state: 'Jammu and Kashmir',
  pincode: '190001',
  paymentMethod: 'upi' as const,
};

describe('checkoutSchema', () => {
  it('accepts a valid Indian address', () => {
    expect(checkoutSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a phone number starting below 6', () => {
    expect(checkoutSchema.safeParse({ ...valid, phone: '5812345678' }).success).toBe(false);
  });

  it('rejects a phone number that is not ten digits', () => {
    expect(checkoutSchema.safeParse({ ...valid, phone: '98123456' }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, phone: '98123456789' }).success).toBe(false);
  });

  it('accepts a mobile number the way people write it, and stores ten digits', () => {
    for (const phone of ['98123 45678', '+91 98123-45678', '+919812345678', '09812345678', '919812345678']) {
      const result = checkoutSchema.safeParse({ ...valid, phone });
      expect(result.success, phone).toBe(true);
      if (result.success) expect(result.data.phone).toBe('9812345678');
    }
  });

  it('rejects a state that is not one, and an address no courier could print', () => {
    expect(checkoutSchema.safeParse({ ...valid, state: 'Narnia' }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, address1: 'x'.repeat(200_000) }).success).toBe(false);
  });

  it('offers no cash on delivery, which nothing here can collect', () => {
    expect(PAYMENT_METHODS).not.toContain('cod');
  });

  it('rejects a PIN code starting with zero', () => {
    expect(checkoutSchema.safeParse({ ...valid, pincode: '090001' }).success).toBe(false);
  });

  it('rejects a malformed email', () => {
    expect(checkoutSchema.safeParse({ ...valid, email: 'nope' }).success).toBe(false);
  });

  it('reports the field path for each error', () => {
    const result = checkoutSchema.safeParse({ ...valid, pincode: '1' });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0].path).toEqual(['pincode']);
  });

  it('rejects a name shorter than two characters or longer than sixty', () => {
    expect(checkoutSchema.safeParse({ ...valid, fullName: 'A' }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, fullName: 'x'.repeat(61) }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, fullName: 'x'.repeat(60) }).success).toBe(true);
  });

  it('requires the first address line, the city and the state', () => {
    for (const field of ['address1', 'city', 'state'] as const) {
      expect(checkoutSchema.safeParse({ ...valid, [field]: '' }).success).toBe(false);
    }
  });

  it('trims surrounding whitespace before checking and before storing', () => {
    const result = checkoutSchema.safeParse({
      ...valid,
      fullName: '  Ayesha Khan  ',
      pincode: ' 190001 ',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.fullName).toBe('Ayesha Khan');
      expect(result.data.pincode).toBe('190001');
    }
  });

  it('treats whitespace alone as an empty required field', () => {
    expect(checkoutSchema.safeParse({ ...valid, city: '   ' }).success).toBe(false);
  });

  it('leaves the second address line optional', () => {
    expect(checkoutSchema.safeParse({ ...valid, address2: undefined }).success).toBe(true);
    expect(checkoutSchema.safeParse({ ...valid, address2: 'Near the chinar' }).success).toBe(true);
  });

  it('accepts every payment method it offers, and nothing else', () => {
    for (const method of PAYMENT_METHODS) {
      expect(checkoutSchema.safeParse({ ...valid, paymentMethod: method }).success).toBe(true);
    }
    expect(checkoutSchema.safeParse({ ...valid, paymentMethod: 'bitcoin' }).success).toBe(false);
  });

  it('offers every Indian state and union territory for the address', () => {
    expect(INDIAN_STATES).toContain('Jammu and Kashmir');
    expect(INDIAN_STATES).toContain('Ladakh');
    expect(INDIAN_STATES.length).toBeGreaterThanOrEqual(36);
    expect(new Set(INDIAN_STATES).size).toBe(INDIAN_STATES.length);
  });
});

describe('fieldErrors', () => {
  it('is empty for a valid address', () => {
    expect(fieldErrors(checkoutSchema.safeParse(valid))).toEqual({});
  });

  it('maps one message per bad field, ready to hang off an input', () => {
    const errors = fieldErrors(
      checkoutSchema.safeParse({ ...valid, phone: '123', pincode: '090001' }),
    );
    expect(Object.keys(errors).sort()).toEqual(['phone', 'pincode']);
    expect(errors.phone).toMatch(/mobile number/i);
    expect(errors.pincode).toMatch(/pin code/i);
  });

  it('strips a wrapper path so each message matches the input that carries it', () => {
    const errors = fieldErrors(
      checkoutRequestSchema.safeParse({
        customer: { ...valid, phone: '123' },
        lines: [{ productId: 'a', variantId: 'b', quantity: 1 }],
      }),
      { strip: 'customer.' },
    );
    expect(Object.keys(errors)).toEqual(['phone']);
  });

  it('leaves paths outside the wrapper alone', () => {
    const errors = fieldErrors(
      checkoutRequestSchema.safeParse({ customer: valid, lines: [] }),
      { strip: 'customer.' },
    );
    expect(Object.keys(errors)).toEqual(['lines']);
  });
});

describe('checkoutRequestSchema', () => {
  const lines = [{ productId: 'kashmiri-saffron', variantId: 'kashmiri-saffron-v1', quantity: 2 }];

  it('accepts a customer with at least one line', () => {
    expect(checkoutRequestSchema.safeParse({ customer: valid, lines }).success).toBe(true);
  });

  it('rejects an empty cart — there is nothing to place', () => {
    expect(checkoutRequestSchema.safeParse({ customer: valid, lines: [] }).success).toBe(false);
  });

  it('rejects a non-positive or fractional quantity', () => {
    for (const quantity of [0, -1, 1.5]) {
      const result = checkoutRequestSchema.safeParse({
        customer: valid,
        lines: [{ ...lines[0], quantity }],
      });
      expect(result.success).toBe(false);
    }
  });

  it('rejects a quantity beyond what one line may hold', () => {
    const result = checkoutRequestSchema.safeParse({
      customer: valid,
      lines: [{ ...lines[0], quantity: 1000 }],
    });
    expect(result.success).toBe(false);
  });

  it('caps the number of lines in one request', () => {
    const many = Array.from({ length: MAX_ORDER_LINES + 1 }, () => lines[0]);
    expect(checkoutRequestSchema.safeParse({ customer: valid, lines: many }).success).toBe(false);
  });
});
