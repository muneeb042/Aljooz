import type { Metadata } from 'next';
import { repo } from '@/lib/commerce/local';
import { business } from '@/content/business';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { PageHero } from '@/components/editorial/PageHero';
import { SplitSection } from '@/components/editorial/SplitSection';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Our Story',
  description:
    'AL-JOOZ packs and markets Kashmiri dry fruits, saffron, honey and kahwa from Chadoora in Budgam. What we promise, and what we deliberately do not.',
  path: '/about',
});

function photoOf(slug: string, index = 0) {
  const product = repo.getProduct(slug);
  if (!product) throw new Error(`/about expected product "${slug}" to exist`);
  return product.images[Math.min(index, product.images.length - 1)];
}

const PRINCIPLES = [
  {
    title: 'Origin on the label, not in the marketing',
    body: 'Every pack says where it was packed and by whom. Where something is not a Kashmiri crop — a spice blend, an attar — the product page says so instead of letting the brand name imply otherwise.',
  },
  {
    title: 'Nothing polished to look better than it is',
    body: 'No bleaching, no buffing, no colouring, no bulking. Kernels are the colour they came out of the shell and honey sets in the cold, because that is what those things do.',
  },
  {
    title: 'A range small enough to know',
    body: 'Eighteen products. Not a catalogue assembled from whatever a distributor had, but a short list we can actually account for.',
  },
  {
    title: 'Claims we can stand behind',
    body: 'You will not find an organic badge, a lab-test seal or an award on this site, because we hold none of them. Where a claim is not verified, it is not advertised as one.',
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Our story"
        title="Naturally premium, and nothing more than that"
        lede="AL-JOOZ is a small Kashmiri brand that buys at origin, packs at Chadoora in Budgam, and tries very hard not to say anything about its products that is not true."
        image={photoOf('kashmiri-walnut-kernels', 1)}
      />

      <SplitSection
        eyebrow="Why we started"
        title="Most “Kashmiri” never saw the valley"
        image={photoOf('kashmiri-saffron', 1)}
        paragraphs={[
          'Walk through any dry-fruit market in India and you will be sold Kashmiri walnuts, Kashmiri kesar and Kashmiri honey by people who have never been here. The name travels well and costs nothing to use.',
          'What arrives under it is usually blended, often relabelled and sometimes not from Kashmir at all. Saffron is powdered so it cannot be inspected. Walnuts are bleached so they look the same in every bag. The word "Kashmiri" ends up describing a price bracket rather than a place.',
          'AL-JOOZ exists to sit against that, in a small way: buy where the thing grew, pack it close by, and put the address on the tin.',
        ]}
      />

      <section className="border-t border-line py-16 sm:py-20">
        <Container>
          <div className="max-w-2xl">
            <p className="mb-4 text-[0.7rem] uppercase tracking-[0.22em] text-gold-ink">
              What we promise
            </p>
            <h2 className="font-display text-3xl leading-[1.15] text-ink sm:text-4xl">
              Four things, kept deliberately modest
            </h2>
            <p className="mt-5 text-[1.02rem] leading-[1.75] text-muted">
              A promise is only worth making if it can be kept every time. These are the ones we
              can keep.
            </p>
          </div>

          <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {PRINCIPLES.map((principle, index) => (
              <li key={principle.title} className="border-t border-line pt-6">
                <p className="text-xs tabular-nums text-gold-ink">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-3 font-display text-xl text-ink">{principle.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{principle.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <SplitSection
        eyebrow="Where we are"
        title="Briar Gund, Chadoora, Budgam"
        image={photoOf('kashmiri-shahi-kahwa', 1)}
        reverse
        paragraphs={[
          `${business.name} packs and markets from Chadoora, in Budgam district, about half an hour from Srinagar. It is a packing address rather than a shopfront — worth saying, because people do sometimes arrive.`,
          'Filling and sealing happen in small batches. That is partly a matter of scale and partly deliberate: a pack that sits in a warehouse for a year loses the thing that made it worth buying.',
        ]}
      />

      <section className="border-t border-line py-16 sm:py-20">
        <Container className="text-center">
          <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
            Start with the kitchen
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-[0.95rem] leading-relaxed text-muted">
            Walnuts, almonds, saffron, honey and kahwa — the six categories the valley is
            actually known for.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/shop" size="lg">
              Shop the range
            </Button>
            <Button href="/kashmir" variant="secondary" size="lg">
              From Kashmir
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
