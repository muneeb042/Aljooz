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
 * That split only has room from `lg`. Below it the columns would stack and the
 * photograph would drop below the fold as a separate block, which reads as a
 * different page. So on phones and tablets the photograph leaves the flow
 * entirely and fills the section behind the type, dimmed to a texture the way
 * `PageHero` treats its own backdrop — same picture, same first impression, at
 * every width.
 *
 * The image is the LCP element — it loads with priority and nothing else does.
 */
export function Hero({ image }: { image: ProductImage }) {
  return (
    <section className="relative -mt-16 overflow-hidden bg-ink sm:-mt-18">
      <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[1fr_1.05fr]">
        <div className="relative z-10 flex min-h-[85svh] items-center px-5 pb-14 pt-28 sm:min-h-[80svh] sm:px-8 sm:pb-20 sm:pt-32 lg:min-h-0 lg:py-32 lg:pl-14 xl:pl-20">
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

        {/*
          Out of flow below `lg`, so it backs the whole section — including the
          strip the transparent header sits over. From `lg` it returns to its
          own grid column beside the type.
        */}
        <div className="absolute inset-0 lg:relative lg:inset-auto lg:min-h-[42rem]">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            fetchPriority="high"
            sizes="(min-width: 1024px) 52vw, 100vw"
            placeholder="blur"
            blurDataURL={image.blurDataURL}
            className="object-cover object-top opacity-50 lg:object-center lg:opacity-100"
          />
          {/* Below lg the type crosses the whole frame, so the scrim has to
              carry contrast everywhere rather than feather one edge. */}
          <div
            className="absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/55 to-ink/85 lg:hidden"
            aria-hidden="true"
          />
          {/* Feathers the photograph into the ink panel instead of a hard seam. */}
          <div
            className="absolute inset-y-0 left-0 hidden w-32 bg-gradient-to-r from-ink to-transparent lg:block"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
