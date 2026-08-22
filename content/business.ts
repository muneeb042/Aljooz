/* ---------------------------------------------------------------------------
 * Business details.
 *
 * ⚠️ PLACEHOLDERS. No business contact information was supplied. Replace every
 * value below before launch — these strings appear in the footer, on /contact,
 * in Organization structured data and in the order confirmation email copy.
 * ------------------------------------------------------------------------- */
export const IS_DEMO_BUSINESS_DETAILS = true;

export const business = {
  name: 'AL-JOOZ',
  legalName: 'AL-JOOZ',
  tagline: 'Naturally Premium',
  roundel: 'Pure · Natural · Authentic',
  origin: 'From the pristine fields of Kashmir',
  // ⚠️ NOT PUBLISHED. `IS_DEMO_BUSINESS_DETAILS` is still true, so nothing
  // below is rendered anywhere. See `readOffPackaging` for what the photography
  // actually shows and what still needs confirming.
  email: 'hello@aljooz.example',
  phone: '+91 00000 00000',
  whatsapp: '+91 00000 00000',
  address: {
    // Read off the pack: "Packed & Marketed By AL-JOOZ, Briar Gund Chadoora
    // Budgam Kashmir". The PIN code is not printed legibly — confirm before launch.
    line1: 'Briar Gund, Chadoora',
    line2: 'Budgam',
    state: 'Jammu and Kashmir',
    pincode: '',
    country: 'India',
  },
  social: {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
    youtube: '',
  },
  /** Business hours shown on /contact. */
  hours: 'Monday to Saturday, 10am – 6pm IST',
} as const;

/**
 * Contact details transcribed from the back label of the Kashmiri Saffron jar
 * (`KASHMIRI SAFFRON/SAVE_20260118_101118.jpg`), which photographs the printed
 * block clearly enough to read.
 *
 * NOTHING HERE IS PUBLISHED. Confirm each value with AL-JOOZ, copy the
 * confirmed ones into `business` above, then set IS_DEMO_BUSINESS_DETAILS to
 * false. Publishing an address that bounces is worse than publishing none.
 */
export const readOffPackaging = {
  /** Legible. Confirm the spelling before use. */
  email: 'aljoozkashmir@gmail.com',
  /** Legible. Note it is .com, not .in. */
  website: 'www.aljooz.com',
  /**
   * NOT legible enough to use. The two numbers scan as roughly
   * "9596192900" and "9107116001", but individual digits are ambiguous and the
   * walnut pack appears to print different ones again. Ask, do not guess.
   */
  phoneUnconfirmed: ['9596192900', '9107116001'],
  address: 'Briar Gund Chadoora Budgam Kashmir',
} as const;

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
