import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { buildMetadata } from '@/lib/seo/metadata';
import { imageCredits } from '@/content/image-credits';
import { products } from '@/content/products';

export const metadata: Metadata = buildMetadata({
  title: 'Image credits',
  description:
    'Where the photography on this site comes from, and the licence each borrowed photograph is used under.',
  path: '/credits',
});

const nameOf = (slug: string) => products.find((product) => product.slug === slug)?.name ?? slug;

/**
 * Attribution for the photographs AL-JOOZ did not shoot.
 *
 * Two of the licences used here (CC BY and CC BY-SA) require the author,
 * licence, source and any changes to be named wherever the work is published,
 * and the share-alike ones require the edited version to carry the same licence. This page is where that obligation is discharged, and it is linked
 * from every product that uses one and from the footer.
 */
export default function CreditsPage() {
  return (
    <Container size="narrow" className="py-12 sm:py-16">
      <SectionHeading
        as="h1"
        title="Image credits"
      />

      <p className="text-text">
        These products have no AL-JOOZ photograph yet, so each shows a freely licensed photograph of
        the ingredient. None of them shows an AL-JOOZ pack. Each has been edited as noted below,
        and the edited version carries the same licence as the original.
      </p>

      <ul className="mt-10 space-y-8">
        {imageCredits.map((credit) => (
          <li key={credit.slug} className="border-t border-line pt-6">
            <h2 className="font-display text-xl text-ink">
              <Link
                href={`/product/${credit.slug}`}
                className="underline-offset-4 hover:text-accent hover:underline"
              >
                {nameOf(credit.slug)}
              </Link>
            </h2>

            <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-text sm:grid-cols-[7rem_1fr]">
              <dt>
                Photograph
              </dt>
              <dd>
                <a
                  href={credit.source}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="text-ink underline underline-offset-4 hover:text-accent"
                >
                  {credit.title}
                </a>{' '}
                on Wikimedia Commons
              </dd>

              <dt>Author</dt>
              <dd>{credit.author}</dd>

              <dt>Licence</dt>
              <dd>
                {credit.licenceUrl ? (
                  <a
                    href={credit.licenceUrl}
                    rel="noopener noreferrer license"
                    target="_blank"
                    className="text-ink underline underline-offset-4 hover:text-accent"
                  >
                    {credit.licence}
                  </a>
                ) : (
                  credit.licence
                )}
                
              </dd>

              <dt>Changes</dt>
              <dd>{credit.changes}</dd>
            </dl>
          </li>
        ))}
      </ul>

    </Container>
  );
}
