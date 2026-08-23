import type { Metadata } from 'next';
import Link from 'next/link';
import { faqGroups, faqEntries } from '@/content/faq';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GoldRule } from '@/components/brand/GoldRule';
import { Accordion } from '@/components/ui/Accordion';
import { buildMetadata } from '@/lib/seo/metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqSchema } from '@/lib/seo/schema';

export const metadata: Metadata = buildMetadata({
  title: 'FAQ',
  description:
    'Answers about AL-JOOZ products, delivery across India, payments and returns — including why the review sections are empty.',
  path: '/faq',
});

export default function FaqPage() {
  return (
    <Container size="narrow" className="py-12 sm:py-16">
      <JsonLd data={faqSchema(faqEntries)} />

      <SectionHeading
        as="h1"
        eyebrow="Support"
        title="Questions"
        description="If something is not here, write to us — the range is small enough that we can answer properly."
      />

      <GoldRule className="my-10" />

      <div className="space-y-14">
        {faqGroups.map((group) => (
          <section key={group.id} aria-labelledby={`faq-${group.id}`}>
            <h2
              id={`faq-${group.id}`}
              className="mb-5 text-xs uppercase tracking-[0.18em] text-gold-ink"
            >
              {group.title}
            </h2>
            <Accordion
              items={group.entries.map((entry) => ({
                question: entry.question,
                answer: (
                  <div className="space-y-4">
                    {entry.answer.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                ),
              }))}
            />
          </section>
        ))}
      </div>

      <p className="mt-14 text-[0.95rem] leading-relaxed text-muted">
        Still stuck?{' '}
        <Link href="/contact" className="text-ink underline underline-offset-4 hover:text-gold-ink">
          Get in touch
        </Link>
        , or read how we{' '}
        <Link href="/sourcing" className="text-ink underline underline-offset-4 hover:text-gold-ink">
          source and pack
        </Link>
        .
      </p>
    </Container>
  );
}
