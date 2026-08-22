import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GoldRule } from '@/components/brand/GoldRule';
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
  eyebrow,
  title,
  lede,
  updatedAt,
  sections,
  provisional = true,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  /** ISO date this text was last written. */
  updatedAt: string;
  sections: PolicySection[];
  provisional?: boolean;
}) {
  return (
    <Container size="narrow" className="py-12 sm:py-16">
      <SectionHeading as="h1" eyebrow={eyebrow} title={title} description={lede} />

      <p className="mt-6 text-xs uppercase tracking-[0.14em] text-muted">
        Last updated {formatDate(updatedAt)}
      </p>

      {provisional ? (
        <div role="note" className="mt-8 border-l-2 border-gold bg-gold/8 px-5 py-4">
          <p className="text-xs uppercase tracking-[0.16em] text-ink">Draft policy</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            This page is a reasonable default, written while the store was being built. It has
            not been reviewed by a lawyer and does not yet reflect AL-JOOZ&apos;s final terms.
            Please contact us before relying on anything here.
          </p>
        </div>
      ) : null}

      <GoldRule className="my-10" />

      <div className="space-y-10">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-2xl text-ink">{section.heading}</h2>
            <div className="mt-4 space-y-4 text-[1rem] leading-[1.75] text-muted">
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.list ? (
                <ul className="space-y-2.5">
                  {section.list.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-3 h-1 w-1 shrink-0 rounded-full bg-gold"
                      />
                      {item}
                    </li>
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
