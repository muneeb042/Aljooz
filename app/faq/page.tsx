import type { Metadata } from 'next';
import Link from 'next/link';
import { faqGroups, faqEntries } from '@/content/faq';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Accordion } from '@/components/ui/Accordion';
import { buildMetadata } from '@/lib/seo/metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqSchema } from '@/lib/seo/schema';

export const metadata: Metadata = buildMetadata({
  title: 'FAQ',
  description: 'Answers about AL-JOOZ products, delivery across India and returns.',
  path: '/faq',
});

export default function FaqPage() {
  return (
    <Container size="narrow" className="py-10 sm:py-14">
      <JsonLd data={faqSchema(faqEntries)} />

      <SectionHeading as="h1" title="Questions" />

      <div className="space-y-10">
        {faqGroups.map((group) => (
          <section key={group.id} aria-labelledby={`faq-${group.id}`}>
            <h2 id={`faq-${group.id}`} className="mb-3 font-display text-xl text-ink">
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

      <p className="mt-10 text-muted">
        Something else?{' '}
        <Link href="/contact" className="text-ink underline underline-offset-4 hover:text-accent">
          Contact us
        </Link>
      </p>
    </Container>
  );
}
