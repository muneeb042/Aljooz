import Image from 'next/image';
import type { ProductImage } from '@/lib/commerce/types';
import { Button } from '@/components/ui/Button';

/** One big photograph of an ingredient and one sentence about the shop. */
export function StoryBand({ photo }: { photo: ProductImage }) {
  return (
    <section aria-label="Our story" className="grid bg-sky lg:grid-cols-2">
      <div className="relative min-h-72 sm:min-h-96 lg:order-2 lg:min-h-[36rem]">
        <Image src={photo.src} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-col items-start justify-center px-5 py-12 sm:px-8 lg:px-16">
        <p className="poster max-w-[13ch] text-5xl text-ink sm:text-7xl xl:text-8xl">
          We buy food where it is grown and pack it close by
        </p>
        <Button href="/about" size="lg" className="mt-8">
          Our story
        </Button>
      </div>
    </section>
  );
}
