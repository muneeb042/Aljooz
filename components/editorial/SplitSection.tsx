import Image from 'next/image';
import type { ProductImage } from '@/lib/commerce/types';
import { Container } from '@/components/ui/Container';
import { GoldRule } from '@/components/brand/GoldRule';
import { cn } from '@/lib/utils/cn';

/**
 * An editorial chapter: photograph on one side, prose on the other, sides
 * alternating down the page.
 *
 * The image keeps its own column rather than going full-bleed, because every
 * source photograph is portrait at about 1024px wide and stretching one across
 * a wide viewport upscales it into mush.
 */
export function SplitSection({
  eyebrow,
  title,
  paragraphs,
  list,
  image,
  reverse = false,
  className,
}: {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  list?: string[];
  /** Omitted for chapters we have no honest photograph for. */
  image?: ProductImage;
  reverse?: boolean;
  className?: string;
}) {
  const prose = (
    <div className={cn(!image && 'mx-auto max-w-2xl text-center')}>
      <p className="mb-4 text-[0.7rem] uppercase tracking-[0.22em] text-gold-ink">{eyebrow}</p>
      <h2 className="font-display text-3xl leading-[1.15] text-ink sm:text-4xl">{title}</h2>
      <GoldRule className={cn('my-7 max-w-24', !image && 'mx-auto')} />

      <div className="max-w-lg space-y-5 text-[1.02rem] leading-[1.75] text-muted">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {list ? (
          <ul className="space-y-2.5 pt-1">
            {list.map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden="true" className="mt-3 h-1 w-1 shrink-0 rounded-full bg-gold" />
                {item}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );

  return (
    <section className={cn('py-16 sm:py-20', className)}>
      <Container>
        {image ? (
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div
              className={cn(
                'relative aspect-4/5 overflow-hidden bg-paper-deep',
                reverse && 'lg:order-2',
              )}
            >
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
            {prose}
          </div>
        ) : (
          prose
        )}
      </Container>
    </section>
  );
}
