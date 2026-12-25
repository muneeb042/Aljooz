import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { formatDate } from '@/lib/utils/format';

export interface PolicySection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

/**
 * The shared shell for the policy pages.
 *
 * AL-JOOZ's terms as of 2026-12-25. No lawyer has reviewed them.
 */
export function PolicyPage({
  title,
  lede,
  updatedAt,
  sections,
}: {
  title: string;
  lede?: string;
  /** ISO date this text was last written. */
  updatedAt: string;
  sections: PolicySection[];
}) {
  return (
    <Container size="narrow" className="py-12 sm:py-16">
      <SectionHeading as="h1" title={title} description={lede} />

      <p className="text-sm text-muted">
        Last updated {formatDate(updatedAt)}
      </p>

      <div className="mt-10 space-y-9">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-2xl text-ink">{section.heading}</h2>
            <div className="mt-3 space-y-3 text-text">
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.list ? (
                <ul className="list-disc space-y-1.5 pl-5 marker:text-accent">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </section>
        ))}
      </div>
    </Container>
  );
}
