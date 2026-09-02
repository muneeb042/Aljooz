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
 * The source photography is mostly portrait at ~1024px wide, but a couple of
 * products were shot landscape. The stage takes its aspect from the first
 * photograph rather than forcing one on all of them — a 3:2 frame cropped to
 * 4:5 loses nearly half the picture. Any frame that disagrees with the stage
 * is contained inside it instead of cropped.
 */
export function ProductGallery({
  images,
  className,
}: {
  images: ProductImage[];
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
    <div className={cn('lg:flex lg:gap-5', className)}>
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
                'relative shrink-0 overflow-hidden border bg-paper-deep transition-colors',
                landscape ? 'h-14 w-20' : 'h-20 w-16',
                index === active ? 'border-ink' : 'border-line hover:border-muted',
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
            'no-scrollbar relative flex overflow-x-auto bg-paper-deep',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
            many && 'snap-x snap-mandatory',
          )}
        >
          {images.map((image, index) => (
            <div
              key={image.src}
              className={cn(
                'relative w-full shrink-0 snap-center',
                landscape ? 'aspect-3/2' : 'aspect-4/5',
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
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Photography coming soon — the pack you receive is the one described below.
          </p>
        ) : null}

        {images[0]?.isStock ? (
          <p className="mt-3 text-xs leading-relaxed text-muted">
            This is a photograph of the ingredient, not of the AL-JOOZ pack — our own
            photography is still being shot.{' '}
            <Link href="/credits" className="underline underline-offset-4 hover:text-ink">
              Image credit
            </Link>
            .
          </p>
        ) : null}

        {many ? (
          <div className="mt-4 flex justify-center gap-2 lg:hidden">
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
                    index === active ? 'bg-ink' : 'bg-line',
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

/** Fill the stage where the orientations agree; otherwise show the whole frame. */
function fit(image: ProductImage, landscapeStage: boolean): string {
  if (image.isPlaceholder) return 'object-contain';
  return isLandscape(image) === landscapeStage ? 'object-cover' : 'object-contain';
}
