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
  email: 'hello@aljooz.example',
  phone: '+91 00000 00000',
  whatsapp: '+91 00000 00000',
  address: {
    line1: 'Address line 1',
    line2: 'Srinagar',
    state: 'Jammu and Kashmir',
    pincode: '190001',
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

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
