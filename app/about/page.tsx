import type { Metadata } from 'next';
import Image from 'next/image';
import { repo } from '@/lib/commerce/local';
import { business } from '@/content/business';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ArchFrame } from '@/components/brand/Arch';
import { Button } from '@/components/ui/Button';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Our story',
  description:
    'AL-JOOZ packs Kashmiri dry fruits, saffron, honey and kahwa in Chadoora, Budgam. Where things come from and how they are packed.',
  path: '/about',
});

const FACTS = [
  {
    title: 'Where it comes from',
    body: 'Walnuts, almonds, saffron, honey and rajma are bought in Kashmir. A spice blend or a perfume oil is not a Kashmiri crop, and its product page says so.',
  },
  {
    title: 'What we leave alone',
    body: 'Walnuts are not bleached and almonds are not polished. Honey is raw, so it can set in the cold. Colour and size vary from pack to pack.',
  },
  {
    title: 'What we do not claim',
    body: 'We hold no organic certificate and no lab-test seal for this site to show, so it shows none.',
  },
];

export default function AboutPage() {
  const photo = repo.getProduct('kashmiri-saffron')?.images[0];

  return (
    <Container className="py-10 sm:py-14">
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <SectionHeading as="h1" title="Our story" className="mb-5" />
          <div className="max-w-xl space-y-4 text-lg text-text">
            <p>
              {business.name} is a small brand from {business.address.line1}, in the{' '}
              {business.address.line2} district of Kashmir. We buy food where it is grown and pack
              it close by.
            </p>
            <p>
              A lot of what is sold as Kashmiri never came from here. So our address is on every
              pack, and our saffron is sold as whole threads you can check for yourself.
            </p>
          </div>
          <Button href="/shop" size="lg" className="mt-7">
            Shop all products
          </Button>
        </div>

        {photo ? (
          <ArchFrame className="mx-auto w-full max-w-md">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              priority
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-cover"
            />
          </ArchFrame>
        ) : null}
      </div>

      <div className="mt-14 divide-y divide-line border-y border-line">
        {FACTS.map((fact) => (
          <section key={fact.title} className="grid gap-2 py-6 sm:grid-cols-[16rem_1fr] sm:gap-8">
            <h2 className="font-display text-xl text-ink">{fact.title}</h2>
            <p className="max-w-2xl text-text">{fact.body}</p>
          </section>
        ))}
      </div>
    </Container>
  );
}
