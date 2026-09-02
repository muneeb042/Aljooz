import type { Metadata } from 'next';
import Link from 'next/link';
import { business, IS_DEMO_BUSINESS_DETAILS } from '@/content/business';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GoldRule } from '@/components/brand/GoldRule';
import { Button } from '@/components/ui/Button';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Contact',
  description: 'How to reach AL-JOOZ, packed and marketed from Chadoora, Budgam, Kashmir.',
  path: '/contact',
});

export default function ContactPage() {
  const { address } = business;

  return (
    <Container size="narrow" className="py-12 sm:py-16">
      <SectionHeading
        as="h1"
        eyebrow="Contact"
        title="Get in touch"
        description="The range is small enough that questions get a real answer rather than a ticket number."
      />

      <GoldRule className="my-10" />

      {IS_DEMO_BUSINESS_DETAILS ? (
        // The packaging carries a website and two cell numbers, but neither is
        // legible enough in the supplied photography to publish. Printing a
        // plausible-looking placeholder would be worse than printing nothing.
        <div role="note" className="mb-10 border-l-2 border-gold bg-gold/8 px-5 py-4">
          <p className="text-xs uppercase tracking-[0.16em] text-ink">Contact details pending</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            AL-JOOZ has not yet published a phone number or email address for this store, so
            none is shown here. We would rather leave the space blank than fill it with a number
            that does not ring.
          </p>
        </div>
      ) : null}

      <div className="grid gap-10 sm:grid-cols-2">
        <section aria-labelledby="contact-address">
          <h2 id="contact-address" className="text-xs uppercase tracking-[0.18em] text-gold-ink">
            Packed and marketed by
          </h2>
          <address className="mt-4 text-[1rem] not-italic leading-[1.8] text-muted">
            {business.legalName}
            <br />
            {address.line1}
            <br />
            {address.line2}
            {address.pincode ? ` ${address.pincode}` : ''}
            <br />
            {address.state}, {address.country}
          </address>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            This is a packing address, not a shopfront. Please get in touch before travelling.
          </p>
        </section>

        <section aria-labelledby="contact-reach">
          <h2 id="contact-reach" className="text-xs uppercase tracking-[0.18em] text-gold-ink">
            Reaching us
          </h2>

          {IS_DEMO_BUSINESS_DETAILS ? (
            <p className="mt-4 text-[1rem] leading-[1.8] text-muted">
              A phone number and email address will appear here as soon as AL-JOOZ confirms
              them. In the meantime the{' '}
              <Link href="/faq" className="text-ink underline underline-offset-4 hover:text-gold-ink">
                FAQ
              </Link>{' '}
              answers most of what people write in about.
            </p>
          ) : (
            <dl className="mt-4 space-y-3 text-[1rem] leading-[1.8] text-muted">
              <div>
                <dt className="sr-only">Email</dt>
                <dd>
                  <a
                    href={`mailto:${business.email}`}
                    className="text-ink underline underline-offset-4 hover:text-gold-ink"
                  >
                    {business.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="sr-only">Phone</dt>
                <dd>
                  <a
                    href={`tel:${business.phone.replace(/\s/g, '')}`}
                    className="text-ink underline underline-offset-4 hover:text-gold-ink"
                  >
                    {business.phone}
                  </a>
                </dd>
              </div>
              {/* The same line takes WhatsApp. Rendered only while that is
                  confirmed — wa.me on a number without WhatsApp opens an error
                  screen, which is worse than offering no link at all. */}
              {business.whatsapp ? (
                <div>
                  <dt className="sr-only">WhatsApp</dt>
                  <dd>
                    <a
                      href={`https://wa.me/${business.whatsapp.replace(/\D/g, '')}`}
                      className="text-ink underline underline-offset-4 hover:text-gold-ink"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {business.whatsapp} on WhatsApp
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          )}

          <h3 className="mt-8 text-xs uppercase tracking-[0.18em] text-gold-ink">Hours</h3>
          <p className="mt-3 text-[1rem] leading-[1.8] text-muted">{business.hours}</p>
        </section>
      </div>

      <GoldRule className="my-12" />

      <section aria-labelledby="contact-orders">
        <h2 id="contact-orders" className="font-display text-2xl text-ink">
          About an order
        </h2>
        <p className="mt-4 text-[1rem] leading-[1.8] text-muted">
          Have your order reference to hand — it is on the confirmation page and begins with{' '}
          <code className="bg-paper-deep px-1.5 py-0.5 text-[0.9em]">AJ-</code> or, on this demo
          store, <code className="bg-paper-deep px-1.5 py-0.5 text-[0.9em]">demo_</code>.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button href="/shipping" variant="secondary">
            Shipping and returns
          </Button>
          <Button href="/faq" variant="secondary">
            Read the FAQ
          </Button>
        </div>
      </section>
    </Container>
  );
}
