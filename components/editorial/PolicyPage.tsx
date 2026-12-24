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
 * ⚠️ Every policy on this site is a reasonable default written to be replaced.
 * None of it has been reviewed by a lawyer, and none of it reflects AL-JOOZ's
 * actual commercial terms, which have not been supplied. The notice below says
 * so on the page itself rather than only in a comment — a visitor reading a
 * returns policy deserves to know it is provisional.
 *
 * Before launch: have these reviewed, then delete `provisional`.
 */
export function PolicyPage({
  title,
  lede,
  updatedAt,
  sections,
  provisional = true,
}: {
  title: string;
  lede?: string;
  /** ISO date this text was last written. */
  updatedAt: string;
  sections: PolicySection[];
  provisional?: boolean;
}) {
  return (
    <Container size="narrow" className="py-12 sm:py-16">
      <SectionHeading as="h1" title={title} description={lede} />

      <p className="text-sm text-muted">
        Last updated {formatDate(updatedAt)}
      </p>

      {provisional ? (
        <div role="note" className="mt-6 rounded-md bg-tint px-5 py-4">
          <p className="font-semibold text-ink">Draft policy</p>
          <p className="mt-1 text-text">
            A lawyer has not reviewed this page yet, and it may not match AL-JOOZ&apos;s final terms.
            Please contact us before relying on it.
          </p>
        </div>
      ) : null}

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
