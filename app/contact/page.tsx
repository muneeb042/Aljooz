import type { Metadata } from 'next';
import Link from 'next/link';
import { business } from '@/content/business';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Contact',
  description: 'Phone, WhatsApp, email and address for AL-JOOZ in Chadoora, Budgam, Kashmir.',
  path: '/contact',
});

const digits = (number: string) => number.replace(/[^\d+]/g, '');
const link = 'text-ink underline underline-offset-4 hover:text-accent';

/** A row shows only once its detail is filled in, in content/business.ts. */
export default function ContactPage() {
  const { address, grievanceOfficer } = business;

  const rows: { title: string; content: React.ReactNode }[] = [];

  if (business.phone) {
    rows.push({
      title: 'Phone',
      content: (
        <a href={`tel:${digits(business.phone)}`} className={link}>
          {business.phone}
        </a>
      ),
    });
  }
  if (business.whatsapp) {
    rows.push({
      title: 'WhatsApp',
      content: (
        <a
          href={`https://wa.me/${digits(business.whatsapp).replace('+', '')}`}
          className={link}
          rel="noopener noreferrer"
          target="_blank"
        >
          Message {business.whatsapp}
        </a>
      ),
    });
  }
  if (business.email) {
    rows.push({
      title: 'Email',
      content: (
        <a href={`mailto:${business.email}`} className={link}>
          {business.email}
        </a>
      ),
    });
  }
  if (business.hours) rows.push({ title: 'Hours', content: business.hours });

  rows.push({
    title: 'Address',
    content: (
      <>
        <address className="not-italic">
          {business.legalName}
          <br />
          {address.line1}
          <br />
          {address.line2} {address.pincode}
          <br />
          {address.state}, {address.country}
        </address>
        <p className="mt-2 text-muted">
          We pack here and do not have a shop, so please call before you travel.
        </p>
      </>
    ),
  });

  if (grievanceOfficer.name) {
    rows.push({
      title: 'Grievance officer',
      content: [grievanceOfficer.name, grievanceOfficer.email, grievanceOfficer.phone]
        .filter(Boolean)
        .join(', '),
    });
  } else if (business.phone && business.email) {
    rows.push({
      title: 'Complaints',
      content: `Call ${business.phone} or email ${business.email}, with your order number.`,
    });
  }

  return (
    <Container size="narrow" className="py-10 sm:py-14">
      <SectionHeading
        as="h1"
        title="Contact"
        description="For help with an order, please have your order reference ready."
      />

      <dl className="divide-y divide-line border-y border-line">
        {rows.map((row) => (
          <div key={row.title} className="grid gap-1 py-5 sm:grid-cols-[12rem_1fr] sm:gap-8">
            <dt className="font-display text-lg text-ink">{row.title}</dt>
            <dd>{row.content}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-8 text-muted">
        You may find your answer in the{' '}
        <Link href="/faq" className={link}>
          FAQ
        </Link>
        ,{' '}
        <Link href="/shipping" className={link}>
          shipping
        </Link>{' '}
        or{' '}
        <Link href="/returns" className={link}>
          returns
        </Link>{' '}
        pages.
      </p>
    </Container>
  );
}
