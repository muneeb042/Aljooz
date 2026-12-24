/* ---------------------------------------------------------------------------
 * Business details.
 *
 * Confirmed by AL-JOOZ on 2026-09-02: email, website, phone (also WhatsApp),
 * PIN code and the Instagram profile. `readOffPackaging` below keeps the
 * provenance trail — including that the printed cell numbers misread.
 *
 * Still unconfirmed and therefore empty: GSTIN, opening hours, the grievance
 * officer, Facebook and YouTube.
 *
 * These strings appear in the footer, on /contact, in Organization structured
 * data and in the order confirmation copy. Anything still unconfirmed is left
 * empty rather than guessed; empty values are filtered out at every render.
 * ------------------------------------------------------------------------- */
export const IS_DEMO_BUSINESS_DETAILS = false;

export const business = {
  name: 'AL-JOOZ',
  legalName: 'AL-JOOZ',
  tagline: 'Naturally Premium',
  roundel: 'Pure · Natural · Authentic',
  origin: 'From the pristine fields of Kashmir',
  /** Confirmed 2026-09-02. */
  email: 'aljoozkashmir@gmail.com',
  /** Confirmed 2026-09-02. Supersedes both numbers printed on the packaging. */
  phone: '+91 95961 92989',
  /** Confirmed 2026-09-02: the same line takes WhatsApp. */
  whatsapp: '+91 95961 92989',
  address: {
    // Printed on the pack: "Packed & Marketed By AL-JOOZ, Briar Gund Chadoora
    // Budgam Kashmir". PIN code confirmed 2026-09-02.
    line1: 'Briar Gund, Chadoora',
    line2: 'Budgam',
    state: 'Jammu and Kashmir',
    pincode: '191113',
    country: 'India',
  },
  social: {
    // Confirmed 2026-09-02. The share link carried an `igsi` tracking token;
    // the canonical profile URL is published instead.
    instagram: 'https://www.instagram.com/aljooz_kashmir',
    facebook: '',
    youtube: '',
  },
  /**
   * Read off six pack photographs that all agree (almond oil, honey, hing,
   * gulkand, Masala Tikki, Mamra Badam). The kahwa tin and lavender oil labels
   * print it one digit short. Check it against the licence before launch.
   */
  fssai: '21025072000262',
  /** Everything below is empty until AL-JOOZ supplies it, and shows nowhere. */
  gstin: '',
  hours: '',
  /** The E-Commerce Rules, 2020 ask for a named person with contact details. */
  grievanceOfficer: { name: '', email: '', phone: '' },
} as const;

/**
 * Contact details transcribed from the back label of the Kashmiri Saffron jar
 * (`KASHMIRI SAFFRON/SAVE_20260118_101118.jpg`), kept as the provenance record
 * for what the packaging itself claims.
 *
 * The email and website were read correctly and AL-JOOZ confirmed both on
 * 2026-09-02. The phone numbers were not: neither transcription matches the
 * confirmed line, which is why they were never published.
 */
export const readOffPackaging = {
  /** Read correctly — confirmed 2026-09-02. */
  email: 'aljoozkashmir@gmail.com',
  /** Read correctly — confirmed 2026-09-02. Note it is .com, not .in. */
  website: 'www.aljooz.com',
  /**
   * Misread. These two transcriptions were both wrong; the confirmed number is
   * `business.phone`. Retained only as a warning against trusting a scan of
   * this label's digits.
   */
  phoneMisread: ['9596192900', '9107116001'],
  address: 'Briar Gund Chadoora Budgam Kashmir',
} as const;

/**
 * Where the site lives. NEXT_PUBLIC_SITE_URL wins; without it, Vercel says
 * which address the project's production site has.
 */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (vercelHost ? `https://${vercelHost}` : 'http://localhost:3000');
