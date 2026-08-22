import Image from 'next/image';
import type { ProductImage } from '@/lib/commerce/types';
import { Container } from '@/components/ui/Container';
import { cn } from '@/lib/utils/cn';

/**
 * The opening of an editorial page: eyebrow, title, lede, over a photograph
 * dimmed nearly to a texture.
 *
 * The photography is portrait at ~1024px, so it is never asked to carry detail
 * across a wide viewport — it sits behind a heavy scrim at low opacity, where
 * upscaling does not show and the type stays legible over any part of it.
 *
 * It anchors to the top of the frame. Every shot in the range puts the pack in
 * the middle and the landscape above it, so a centred crop of a wide, short
 * hero lands on the label and reads as brown mush.
 */
export function PageHero({
  eyebrow,
  title,
  lede,
  image,
  className,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  image?: ProductImage;
  className?: string;
}) {
  return (
    <section className={cn('relative overflow-hidden bg-ink', className)}>
      {image ? (
        <>
          <Image
            src={image.src}
            alt=""
            fill
            priority
            sizes="100vw"
            placeholder="blur"
            blurDataURL={image.blurDataURL}
            className="object-cover object-top opacity-40"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/65 to-ink/85"
            aria-hidden="true"
          />
        </>
      ) : null}

      <Container className="relative py-20 sm:py-28 lg:py-32">
        <div className="max-w-3xl">
          <p className="mb-5 text-[0.7rem] uppercase tracking-[0.24em] text-gold-light">
            {eyebrow}
          </p>
          <h1 className="font-display text-4xl leading-[1.1] text-paper sm:text-5xl lg:text-[3.4rem]">
            {title}
          </h1>
          {lede ? (
            <p className="mt-7 max-w-2xl text-[1.05rem] leading-[1.75] text-paper/70">{lede}</p>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
