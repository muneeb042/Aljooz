import Image from 'next/image';
import type { ProductImage } from '@/lib/commerce/types';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

/**
 * The "why this brand exists" block, set on a dark ground so it reads as a
 * pause in the page rather than another product row.
 */
export function KashmirStory({ image }: { image: ProductImage }) {
  return (
    <section className="relative overflow-hidden bg-ink">
      <Image
        src={image.src}
        alt=""
        fill
        sizes="100vw"
        placeholder="blur"
        blurDataURL={image.blurDataURL}
        className="object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/50" aria-hidden="true" />

      <Container className="relative py-24 sm:py-32">
        <div className="max-w-2xl">
          <p className="mb-5 text-[0.7rem] uppercase tracking-[0.24em] text-gold-light">
            Why AL-JOOZ
          </p>
          <h2 className="font-display text-3xl leading-[1.15] text-paper sm:text-4xl lg:text-[2.9rem]">
            More than a product. A piece of Kashmir.
          </h2>

          <div className="mt-7 space-y-5 text-[1.02rem] leading-[1.75] text-paper/70">
            <p>
              Most of what is sold as Kashmiri elsewhere in India never saw the valley. It is
              blended, relabelled, polished and sold on the strength of a name. That is the
              problem AL-JOOZ was started to sit against.
            </p>
            <p>
              We work close to the source, keep the range small enough to know where each item
              came from, and put the origin on the label rather than in the marketing. Where
              something is not from Kashmir — a spice blend, an attar — we say so.
            </p>
            <p>
              It is a modest promise, and it is one we can actually keep.
            </p>
          </div>

          <div className="mt-9 flex flex-wrap gap-3">
            <Button href="/kashmir" size="lg" variant="onDark">
              From a valley like no other
            </Button>
            <Button href="/about" size="lg" variant="ghost" className="text-paper hover:text-gold-light">
              Our story
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
