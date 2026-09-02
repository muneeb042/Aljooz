import Link from 'next/link';
import type { Category } from '@/lib/commerce/types';
import { business, IS_DEMO_BUSINESS_DETAILS } from '@/content/business';
import { Container } from '@/components/ui/Container';
import { Newsletter } from '@/components/sections/Newsletter';

const ABOUT_LINKS = [
  { href: '/about', label: 'Our Story' },
  { href: '/sourcing', label: 'Sourcing' },
  { href: '/kashmir', label: 'From Kashmir' },
  { href: '/journal', label: 'Journal' },
];

const SUPPORT_LINKS = [
  { href: '/contact', label: 'Contact' },
  { href: '/faq', label: 'FAQ' },
  { href: '/shipping', label: 'Shipping' },
  { href: '/returns', label: 'Returns' },
];

const LEGAL_LINKS = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/credits', label: 'Image credits' },
];

const NETWORK_LABELS: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  youtube: 'YouTube',
};

/** Only the networks with a confirmed profile URL. Instagram is the only one today. */
const socialLinks = Object.entries(business.social).filter(([, url]) => url.length > 0);

function Column({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="mb-4 text-[0.65rem] uppercase tracking-[0.2em] text-gold-light">{title}</h3>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-paper/70 underline-offset-4 transition-colors hover:text-paper hover:underline"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer({ categories }: { categories: Category[] }) {
  const shopLinks = categories
    .filter((c) => c.group === 'kitchen')
    .map((c) => ({ href: `/shop/${c.slug}`, label: c.name }));

  return (
    <footer className="mt-24 bg-ink pb-20 text-paper lg:pb-0">
      <Newsletter />

      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="max-w-xs">
            <p className="font-display text-2xl tracking-[0.2em] text-paper">AL-JOOZ</p>
            <p className="mt-1 font-display text-[0.75rem] italic tracking-[0.08em] text-gold-light">
              {business.tagline}
            </p>
            <p className="mt-5 text-sm leading-relaxed text-paper/60">
              {business.origin}. Dry fruits, saffron, honey, kahwa and traditional preparations,
              brought from the valley to your kitchen.
            </p>

            {/* No contact details have been supplied, and a placeholder address
                that bounces is worse on every page than an honest line. */}
            <div className="mt-6 space-y-1 text-sm text-paper/60">
              {IS_DEMO_BUSINESS_DETAILS ? (
                <p>
                  <Link href="/contact" className="underline-offset-4 hover:text-paper hover:underline">
                    Contact details are not yet published
                  </Link>
                </p>
              ) : (
                <>
                  <p>
                    <a href={`mailto:${business.email}`} className="underline-offset-4 hover:text-paper hover:underline">
                      {business.email}
                    </a>
                  </p>
                  <p>
                    <a
                      href={`tel:${business.phone.replace(/\s/g, '')}`}
                      className="underline-offset-4 hover:text-paper hover:underline"
                    >
                      {business.phone}
                    </a>
                  </p>
                </>
              )}
            </div>

            {/* Only the profiles AL-JOOZ actually has. An anchor with an
                empty href reloads the current page and announces as a link to
                nowhere, so unconfirmed networks render nothing at all. */}
            {!IS_DEMO_BUSINESS_DETAILS && socialLinks.length > 0 ? (
              <div className="mt-5 flex gap-4 text-sm text-paper/60">
                {socialLinks.map(([network, url]) => (
                  <a
                    key={network}
                    href={url}
                    className="hover:text-paper"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {NETWORK_LABELS[network]}
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <Column title="Shop" links={shopLinks} />
          <Column title="About" links={ABOUT_LINKS} />
          <Column title="Support" links={SUPPORT_LINKS} />
          <Column title="Legal" links={LEGAL_LINKS} />
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-paper/12 pt-6 text-xs text-paper/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {business.name}. Product of Kashmir, India.
          </p>
          <p className="uppercase tracking-[0.18em]">Pure · Natural · Authentic</p>
        </div>
      </Container>
    </footer>
  );
}
