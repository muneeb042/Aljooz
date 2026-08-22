import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { GoldRule } from '@/components/brand/GoldRule';
import type { ProductImage } from '@/lib/commerce/types';

/**
 * Split hero: editorial type on an ink panel, photograph in its native
 * portrait aspect alongside.
 *
 * The source photography is portrait and 1024px wide. Stretched full-bleed it
 * upscales and crops into the pack label, so the type would sit on top of the
 * tin's own lettering. Giving the photograph its own half keeps it sharp, keeps
 * the headline clean, and reads as a deliberate composition rather than a
 * cropped product shot.
 *
 * The image is the LCP element — it loads with priority and nothing else does.
 */
export function Hero({ image }: { image: ProductImage }) {
  return (
    <section className="-mt-16 bg-ink sm:-mt-18">
      <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[1fr_1.05fr]">
        <div className="flex items-center px-5 pb-14 pt-28 sm:px-8 sm:pb-20 sm:pt-32 lg:py-32 lg:pl-14 xl:pl-20">
          <div className="max-w-2xl animate-fade-up">
            <p className="text-[0.7rem] uppercase tracking-[0.3em] text-gold-light">
              Pure · Natural · Authentic
            </p>
            <GoldRule className="my-6 max-w-20" />

            <h1 className="font-display text-[2.6rem] leading-[1.06] text-paper sm:text-[3.2rem] lg:text-[3.5rem] xl:text-[4rem]">
              The finest of Kashmir,
              <br className="hidden sm:block" /> delivered to your door.
            </h1>

            <p className="mt-7 max-w-md text-[1.02rem] leading-[1.7] text-paper/65">
              Dry fruits, saffron, honey and traditional preparations — sourced in the valley,
              packed without polishing, and sent across India.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Button href="/shop" size="lg" variant="light">
                Shop Kashmir
              </Button>
              <Button href="/about" size="lg" variant="onDark">
                Our Story
              </Button>
            </div>
          </div>
        </div>

        <div className="relative aspect-4/5 w-full sm:aspect-16/10 lg:aspect-auto lg:min-h-[42rem]">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            fetchPriority="high"
            sizes="(min-width: 1024px) 52vw, 100vw"
            placeholder="blur"
            blurDataURL={image.blurDataURL}
            className="object-cover object-center"
          />
          {/* Feathers the photograph into the ink panel instead of a hard seam. */}
          <div
            className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink to-transparent lg:w-32"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
