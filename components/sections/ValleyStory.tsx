import Image from 'next/image';
import type { ProductImage } from '@/lib/commerce/types';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { GoldRule } from '@/components/brand/GoldRule';

/**
 * "From the Valley" — the editorial block that explains where the products
 * come from. Written plainly: what Kashmir's climate does to a walnut, and
 * why that shows up in the jar. No invented farmer stories.
 */
export function ValleyStory({ image }: { image: ProductImage }) {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-4/5 overflow-hidden bg-paper-deep lg:aspect-3/4">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 1024px) 45vw, 90vw"
              placeholder="blur"
              blurDataURL={image.blurDataURL}
              className="object-cover"
            />
          </div>

          <div>
            <p className="mb-4 text-[0.7rem] uppercase tracking-[0.22em] text-gold-ink">
              From the valley
            </p>
            <h2 className="font-display text-3xl leading-[1.15] text-ink sm:text-4xl lg:text-[2.9rem]">
              From orchards tucked into the Himalayas, to your kitchen.
            </h2>
            <GoldRule className="my-7 max-w-24" />

            <div className="max-w-lg space-y-5 text-[1.02rem] leading-[1.75] text-muted">
              <p>
                Kashmir grows slowly. The valley sits high, the winters are long, and a walnut
                tree here takes its time in a way it never does on the plains. That slowness is
                the whole point — it is what puts the oil into the kernel and the depth into
                the flavour.
              </p>
              <p>
                We buy at origin, from the orchards and fields where these things are actually
                grown. Walnuts are hand-shelled rather than machine-cracked and bleached.
                Saffron is picked in the few short weeks the crocus flowers, and packed whole
                so you can see the stigmas for yourself.
              </p>
              <p>
                Nothing is polished to look better than it is. Kashmiri walnut kernels are
                naturally light, not bright white; raw honey sets in the cold; saffron smells
                like saffron. That is what arriving unprocessed looks like.
              </p>
            </div>

            <Button href="/sourcing" variant="secondary" className="mt-9">
              How we source
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
