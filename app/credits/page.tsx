import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GoldRule } from '@/components/brand/GoldRule';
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
 * licence and source to be named wherever the work is published, and the
 * share-alike ones require the crop — an adaptation — to carry the same
 * licence. This page is where that obligation is discharged, and it is linked
 * from every product that uses one and from the footer.
 */
export default function CreditsPage() {
  return (
    <Container size="narrow" className="py-12 sm:py-16">
      <SectionHeading
        as="h1"
        eyebrow="Credits"
        title="Where these photographs come from"
        description="Most of the photography here is AL-JOOZ's own. Seven products are still waiting to be shot, and stand in with a freely-licensed photograph of the ingredient."
      />

      <GoldRule className="my-10" />

      <p className="text-[1rem] leading-[1.8] text-muted">
        None of the photographs below is a picture of an AL-JOOZ pack. Each shows the
        ingredient the product is made from, is credited to its author, and is cropped to
        this site&rsquo;s portrait format — a crop that carries the same licence as the
        original. Every product using one says so on its own page.
      </p>

      <ul className="mt-10 space-y-8">
        {imageCredits.map((credit) => (
          <li key={credit.slug} className="border-t border-line pt-6">
            <h2 className="font-display text-xl text-ink">
              <Link
                href={`/product/${credit.slug}`}
                className="underline-offset-4 hover:text-gold-ink hover:underline"
              >
                {nameOf(credit.slug)}
              </Link>
            </h2>

            <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-[0.95rem] leading-relaxed text-muted sm:grid-cols-[7rem_1fr]">
              <dt className="text-xs uppercase tracking-[0.14em] text-gold-ink sm:pt-1">
                Photograph
              </dt>
              <dd>
                <a
                  href={credit.source}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="text-ink underline underline-offset-4 hover:text-gold-ink"
                >
                  {credit.title}
                </a>{' '}
                on Wikimedia Commons
              </dd>

              <dt className="text-xs uppercase tracking-[0.14em] text-gold-ink sm:pt-1">Author</dt>
              <dd>{credit.author}</dd>

              <dt className="text-xs uppercase tracking-[0.14em] text-gold-ink sm:pt-1">Licence</dt>
              <dd>
                {credit.licenceUrl ? (
                  <a
                    href={credit.licenceUrl}
                    rel="noopener noreferrer license"
                    target="_blank"
                    className="text-ink underline underline-offset-4 hover:text-gold-ink"
                  >
                    {credit.licence}
                  </a>
                ) : (
                  credit.licence
                )}
                , cropped to 2:3
              </dd>
            </dl>
          </li>
        ))}
      </ul>

      <p className="mt-12 text-sm leading-relaxed text-muted">
        Every other photograph on this site was supplied by AL-JOOZ and shows the actual
        product. As real photography arrives, the borrowed images and their rows here are
        deleted together.
      </p>
    </Container>
  );
}
