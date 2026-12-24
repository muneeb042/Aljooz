import Link from 'next/link';
import type { Category } from '@/lib/commerce/types';
import { business } from '@/content/business';
import { BadamBorder } from '@/components/brand/BadamBorder';
import { Container } from '@/components/ui/Container';
import { Newsletter } from '@/components/sections/Newsletter';

const HELP_LINKS = [
  { href: '/contact', label: 'Contact' },
  { href: '/faq', label: 'FAQ' },
  { href: '/shipping', label: 'Shipping' },
  { href: '/returns', label: 'Returns' },
];

const ABOUT_LINKS = [
  { href: '/about', label: 'Our story' },
  { href: '/journal', label: 'Guides' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/credits', label: 'Image credits' },
];

const linkClass = 'underline-offset-4 hover:underline';

function Column({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="mb-3 font-semibold text-gold">{title}</h2>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer({ categories }: { categories: Category[] }) {
  const { address } = business;
  const shopLinks = categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name }));

  return (
    <footer className="khatamband-ink bg-ink pb-20 text-paper lg:pb-0">
      <BadamBorder />
      {/* Read when the site is built: set it on the host, then deploy again. */}
      {process.env.NEWSLETTER_ENDPOINT ? <Newsletter /> : null}

      <Container className="py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.5fr_1.6fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            {/* eslint-disable-next-line @next/next/no-img-element -- a vector file, with nothing to optimise */}
            <img src="/brand/emblem.svg" alt={business.name} width={176} height={176} loading="lazy" />
            <address className="mt-5 not-italic leading-relaxed">
              {address.line1}, {address.line2}
              <br />
              {address.state} {address.pincode}
            </address>
            <ul className="mt-3 space-y-1">
              <li>
                <a href={`tel:${business.phone.replace(/\s/g, '')}`} className={linkClass}>
                  {business.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${business.email}`} className={linkClass}>
                  {business.email}
                </a>
              </li>
              {business.social.instagram ? (
                <li>
                  <a
                    href={business.social.instagram}
                    className={linkClass}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Instagram
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h2 className="mb-3 font-semibold text-gold">Shop</h2>
            <ul className="columns-2 gap-x-6 space-y-2">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Column title="Help" links={HELP_LINKS} />
          <Column title="About" links={ABOUT_LINKS} />
        </div>

        <p className="mt-10 border-t border-paper/20 pt-5 text-sm">
          © {new Date().getFullYear()} {business.name}
          {business.fssai ? `. FSSAI licence ${business.fssai}` : ''}
          {business.gstin ? `. GSTIN ${business.gstin}` : ''}
        </p>
      </Container>
    </footer>
  );
}
