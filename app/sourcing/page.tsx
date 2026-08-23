import type { Metadata } from 'next';
import { repo } from '@/lib/commerce/local';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { PageHero } from '@/components/editorial/PageHero';
import { SplitSection } from '@/components/editorial/SplitSection';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Sourcing',
  description:
    'How AL-JOOZ buys, sorts and packs — season by season, by hand, and which cosmetic steps are deliberately skipped.',
  path: '/sourcing',
});

function photoOf(slug: string, index = 0) {
  const product = repo.getProduct(slug);
  if (!product) throw new Error(`/sourcing expected product "${slug}" to exist`);
  return product.images[Math.min(index, product.images.length - 1)];
}

const SEASONS = [
  { season: 'Spring', happens: 'Blossom on the almond and apricot orchards. Nothing is harvested; everything is decided.' },
  { season: 'Summer', happens: 'Honey follows the blossom. Lavender is cut and distilled.' },
  { season: 'Autumn', happens: 'The heavy weeks — walnuts come down, and the saffron crocus flowers for a fortnight.' },
  { season: 'Winter', happens: 'Sorting, grading and packing, while the valley is closed in.' },
];

const NOT_DONE = [
  'No bleaching — walnut kernels stay the colour they came out of the shell',
  'No polishing to make a batch look more uniform than it is',
  'No heating honey beyond what is needed to strain it',
  'No grinding saffron, because powder hides everything a buyer would want to judge',
  'No colouring, bulking or anti-caking agents in anything',
];

export default function SourcingPage() {
  return (
    <>
      <PageHero
        eyebrow="Sourcing"
        title="Bought where it grew, packed close by"
        lede="There is no clever supply chain here. There is a short one, run at the pace of the seasons, with the awkward steps left in."
        image={photoOf('apricot-oil')}
      />

      <SplitSection
        eyebrow="Buying"
        title="At origin, in season, in small quantities"
        image={photoOf('kashmiri-walnut-kernels')}
        paragraphs={[
          'Everything is bought in the valley, in the weeks it is available. That makes for a lumpy year — several crops arrive at once and then nothing does for months — and it rules out the usual smoothing trick of topping up with stock from elsewhere under the same label.',
          'Buying small also means buying often, and being present when it happens. It is slower and it costs more per kilo. It is also the only version of this where the origin claim on the pack means anything.',
        ]}
      />

      <section className="border-t border-line py-16 sm:py-20">
        <Container>
          <div className="max-w-2xl">
            <p className="mb-4 text-[0.7rem] uppercase tracking-[0.22em] text-gold-ink">The year</p>
            <h2 className="font-display text-3xl leading-[1.15] text-ink sm:text-4xl">
              Four seasons, and no way around them
            </h2>
          </div>

          <dl className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {SEASONS.map((entry) => (
              <div key={entry.season} className="border-t border-line pt-5">
                <dt className="text-xs uppercase tracking-[0.18em] text-gold-ink">{entry.season}</dt>
                <dd className="mt-3 text-[0.95rem] leading-relaxed text-muted">{entry.happens}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <SplitSection
        eyebrow="Sorting"
        title="Where quality is actually decided"
        image={photoOf('kashmiri-saffron', 2)}
        reverse
        paragraphs={[
          'Sorting is the unglamorous stage that determines almost everything. Nuts are shelled and graded; saffron threads are separated from the rest of the flower; anything broken, discoloured or the wrong size comes out.',
          'Done by hand the yield is lower than a machine line would give. It is also the only stage at which a person looks at each thing, which is the entire argument for doing it that way.',
        ]}
      />

      <section className="border-t border-line bg-paper-deep/40 py-16 sm:py-20">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
            <div>
              <p className="mb-4 text-[0.7rem] uppercase tracking-[0.22em] text-gold-ink">
                What we leave out
              </p>
              <h2 className="font-display text-3xl leading-[1.15] text-ink sm:text-4xl">
                The steps we skip on purpose
              </h2>
              <p className="mt-5 text-[1.02rem] leading-[1.75] text-muted">
                Most of what makes commodity dry fruit look flawless is cosmetic, and most of it
                costs the product something.
              </p>
            </div>

            <ul className="space-y-4 text-[1.02rem] leading-[1.7] text-muted">
              {NOT_DONE.map((item) => (
                <li key={item} className="flex gap-4 border-b border-line pb-4">
                  <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-gold" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <SplitSection
        eyebrow="Packing"
        title="Small batches, sealed at Chadoora"
        image={photoOf('black-forest-honey-500g')}
        paragraphs={[
          'Filling and sealing happen at Chadoora, in Budgam. Batches are small because the quantities are small, and because a pack that sits for a year loses what made it worth buying.',
          'Glass is double-wrapped and tins are sealed before they go into the outer box. That is the difference between a jar of honey arriving and a jar of honey arriving intact.',
        ]}
      />

      <section className="border-t border-line py-16 sm:py-20">
        <Container className="text-center">
          <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
            Read the longer version
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-[0.95rem] leading-relaxed text-muted">
            The journal goes further into what altitude does to a walnut and how to judge saffron
            for yourself.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/journal/from-orchard-to-table" size="lg">
              From orchard to table
            </Button>
            <Button href="/shop" variant="secondary" size="lg">
              Shop the range
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
