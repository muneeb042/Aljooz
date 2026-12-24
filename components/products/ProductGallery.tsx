'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import type { ProductImage } from '@/lib/commerce/types';
import { cn } from '@/lib/utils/cn';

/**
 * The product photography.
 *
 * One scroll-snap stage carries the full-size images, so a phone swipes
 * through them and a desktop pointer can drag; the thumbnail rail scrolls the
 * same stage rather than mounting a second copy of every photograph.
 *
 * The stage takes its shape from the first photograph; any that disagrees is
 * shown whole inside it rather than cropped.
 */
export function ProductGallery({
  images,
  tone = 'bg-paper-deep',
  className,
}: {
  images: ProductImage[];
  /** The ground the packs stand on. */
  tone?: string;
  className?: string;
}) {
  const [active, setActive] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

  function scrollTo(index: number) {
    setActive(index);

    const node = stage.current;
    // Scrolling is the nicety; the selection above is the contract.
    if (!node || typeof node.scrollTo !== 'function') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    node.scrollTo({ left: index * node.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
  }

  // Derived from the scroll position itself, so a swipe and a thumbnail click
  // end up in the same place.
  function onScroll() {
    const node = stage.current;
    if (!node || node.clientWidth === 0) return;
    const index = Math.round(node.scrollLeft / node.clientWidth);
    if (index !== active) setActive(index);
  }

  const many = images.length > 1;
  const landscape = isLandscape(images[0]);

  return (
    <div className={cn('lg:flex lg:gap-5 lg:px-8 lg:pb-10', className)}>
      {many ? (
        <div className="no-scrollbar hidden shrink-0 gap-3 lg:flex lg:max-h-[36rem] lg:flex-col lg:overflow-y-auto">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              onClick={() => scrollTo(index)}
              aria-current={index === active ? 'true' : undefined}
              aria-label={`Show photograph ${index + 1} of ${images.length}`}
              className={cn(
                'relative shrink-0 overflow-hidden border transition-colors',
                tone,
                landscape ? 'h-14 w-20' : 'h-20 w-16',
                index === active ? 'border-2 border-ink' : 'border-ink/25 hover:border-ink',
              )}
            >
              <Image
                src={image.src}
                alt=""
                fill
                sizes="80px"
                className={cn(fit(image, landscape), 'object-center')}
              />
            </button>
          ))}
        </div>
      ) : null}

      <div className="min-w-0 flex-1">
        {/* A scrollable box with nothing focusable inside can be reached with
            a mouse or a finger and not with a keyboard. Making the stage itself
            focusable gives arrow-key scrolling; the thumbnails and dots remain
            the primary way to move between frames. */}
        <div
          ref={stage}
          onScroll={onScroll}
          tabIndex={many ? 0 : undefined}
          role={many ? 'group' : undefined}
          aria-label={many ? `Product photographs, ${images.length} in total` : undefined}
          className={cn(
            'no-scrollbar relative flex overflow-x-auto',
            tone,
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
            many && 'snap-x snap-mandatory',
          )}
        >
          {images.map((image, index) => (
            <div
              key={image.src}
              className={cn(
                'relative w-full shrink-0 snap-center',
                landscape ? 'aspect-3/2' : 'aspect-square lg:aspect-4/5 lg:max-h-[46rem] lg:w-full',
              )}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority={index === 0}
                sizes="(min-width: 1024px) 46vw, 100vw"
                placeholder="blur"
                blurDataURL={image.blurDataURL}
                className={cn(fit(image, landscape), 'object-center', image.isPlaceholder && 'p-8')}
              />
            </div>
          ))}
        </div>

        {images[0]?.isPlaceholder ? (
          <p className="px-5 py-3 text-sm text-ink lg:px-0">
            Photograph to follow.
          </p>
        ) : null}

        {images[0]?.isStock ? (
          <p className="px-5 py-3 text-sm text-ink lg:px-0">
            This photograph shows the ingredient, not the AL-JOOZ pack.{' '}
            <Link href="/credits" className="underline underline-offset-4 hover:text-ink">
              Image credit
            </Link>
            .
          </p>
        ) : null}

        {many ? (
          <div className="flex justify-center gap-2 pb-3 lg:hidden">
            {images.map((image, index) => (
              <button
                key={image.src}
                type="button"
                onClick={() => scrollTo(index)}
                aria-current={index === active ? 'true' : undefined}
                aria-label={`Photograph ${index + 1} of ${images.length}`}
                className="flex h-8 w-8 items-center justify-center"
              >
                <span
                  className={cn(
                    'block h-1.5 w-1.5 rounded-full transition-colors',
                    index === active ? 'bg-ink' : 'bg-ink/30',
                  )}
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function isLandscape(image: ProductImage | undefined): boolean {
  return image !== undefined && !image.isPlaceholder && image.width > image.height;
}

/**
 * A cut-out pack is always shown whole: filling a square stage would cut the
 * base off a tall bottle. A full-frame ingredient photograph fills the stage.
 */
function fit(image: ProductImage, landscapeStage: boolean): string {
  const cutOut = image.width / image.height >= 0.75;
  if (image.isPlaceholder || cutOut) return 'object-contain';
  return isLandscape(image) === landscapeStage ? 'object-cover' : 'object-contain';
}
