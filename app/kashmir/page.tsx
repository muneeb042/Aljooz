import type { Metadata } from 'next';
import { repo } from '@/lib/commerce/local';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { PageHero } from '@/components/editorial/PageHero';
import { SplitSection } from '@/components/editorial/SplitSection';
import { ProductGrid } from '@/components/products/ProductGrid';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'From Kashmir',
  description:
    'The land, the orchards, the craft and the people behind AL-JOOZ — what the valley does to what grows in it, written without embellishment.',
  path: '/kashmir',
});

/** Pulls a named product's photograph for use in an editorial chapter. */
function photoOf(slug: string, index = 0) {
  const product = repo.getProduct(slug);
  if (!product) throw new Error(`/kashmir expected product "${slug}" to exist`);
  return product.images[Math.min(index, product.images.length - 1)];
}

export default function KashmirPage() {
  const featured = repo.getFeatured().slice(0, 4);

  return (
    <>
      <PageHero
        eyebrow="From Kashmir"
        title="From a valley like no other"
        lede="Kashmir is a high, closed valley with a long winter, and almost everything worth saying about what grows here follows from that one fact."
        image={photoOf('kashmiri-walnut-kernels')}
      />

      <SplitSection
        eyebrow="The land"
        title="High, closed, and slow"
        image={photoOf('kashmiri-saffron', 2)}
        paragraphs={[
          'The valley sits in a bowl at altitude, ringed by the Pir Panjal on one side and the greater Himalaya on the other. Air comes in cold, water comes off snow, and the growing season is short at both ends.',
          'What that means agriculturally is that everything here takes longer. A tree gets fewer warm weeks than the same tree would on the plains, and spends the rest of the year dormant. A crop that would be ready twice elsewhere is ready once.',
          'Slowness is not a virtue in itself. It matters because of what it does to a kernel or a stigma — more time to fill, more concentrated when it does.',
        ]}
      />

      <SplitSection
        eyebrow="The orchards"
        title="Walnut, almond, apricot"
        image={photoOf('kashmiri-mamra-badam')}
        reverse
        paragraphs={[
          'Kashmiri orchards are old and small. Walnut trees stand among houses and along field edges as often as in blocks, and many were planted by somebody the present owner is related to.',
          'The trees are not intensively managed. That is partly circumstance and partly the shape of the holdings — you cannot run a plantation regime across a hillside of quarter-acre plots. The result is a crop that varies between trees and between years.',
          'Blossom comes late here and comes all at once. It is the one week of the year the valley is unambiguously pretty, and it is followed by the wait that makes the nut.',
        ]}
      />

      <SplitSection
        eyebrow="The craft"
        title="Done by hand, because it has to be"
        image={photoOf('kashmiri-shahi-kahwa')}
        paragraphs={[
          'A great deal of the work behind these products cannot be mechanised, and would be worse if it were.',
          'Saffron has to be picked flower by flower and opened thread by thread; no machine separates three stigmas from a crocus. Kashmiri walnut shells are thick enough that machine-cracking destroys as much kernel as it frees. Kahwa is a blend, and blends are judged by tasting.',
        ]}
        list={[
          'Saffron picked at first light and separated by hand the same day',
          'Walnuts shelled by hand, which is why whole halves survive',
          'Honey strained rather than heated, so it keeps the character of its season',
          'Sorting done by someone looking at each thing, which is where quality is actually decided',
        ]}
      />

      <SplitSection
        eyebrow="The people"
        title="Whose work this is"
        paragraphs={[
          'We are not going to introduce you to a farmer here, because we would be making him up. AL-JOOZ has not supplied grower names, photographs or family histories, and inventing them is exactly the kind of thing this site was built to avoid.',
          'What can be said honestly is the shape of it. Kashmiri horticulture is smallholder work — orchards measured in trees rather than hectares, harvest handled by the household and the people it can call on, and a season that everyone in a village is doing at the same time.',
          'When real growers are ready to be named and photographed, this section will carry them. Until then it carries this.',
        ]}
      />

      <section className="border-t border-line py-16 sm:py-20">
        <Container>
          <div className="max-w-2xl">
            <p className="mb-4 text-[0.7rem] uppercase tracking-[0.22em] text-gold-ink">
              The products
            </p>
            <h2 className="font-display text-3xl leading-[1.15] text-ink sm:text-4xl">
              What comes out of all that
            </h2>
            <p className="mt-5 max-w-lg text-[1.02rem] leading-[1.75] text-muted">
              Eighteen things, and no more than eighteen. A small range is the only way to know
              where each item came from.
            </p>
          </div>

          <ProductGrid products={featured} columns={4} className="mt-12" />

          <div className="mt-12 flex flex-wrap gap-3">
            <Button href="/shop" size="lg">
              Shop the range
            </Button>
            <Button href="/sourcing" variant="secondary" size="lg">
              How we source
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
