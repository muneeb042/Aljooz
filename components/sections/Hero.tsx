import Image from 'next/image';
import { Arch } from '@/components/brand/Arch';
import { BadamBorder } from '@/components/brand/BadamBorder';
import { Button } from '@/components/ui/Button';

/**
 * The packs standing in the arch of the kahwa tin, under the AL-JOOZ emblem, on
 * the yellow of the labels with a khatamband ceiling pattern worked into it.
 */
export function Hero({ productCount }: { productCount: number }) {
  return (
    <section className="overflow-hidden">
      <div className="khatamband overflow-hidden bg-gold">
        <div className="mx-auto grid max-w-7xl items-end gap-8 px-5 pt-10 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8 lg:pt-12">
          <div className="lg:self-center lg:pb-12">
            <h1 className="font-title text-[2.9rem] leading-[1] text-ink sm:text-6xl lg:text-7xl">
              Walnuts, saffron, honey and kahwa from Kashmir
            </h1>
            <p className="mt-5 max-w-md text-lg text-ink">
              Packed in Chadoora, Budgam. Delivered across India.
            </p>
            <Button href="/shop" size="lg" className="mt-7">
              Shop all {productCount} products
            </Button>
          </div>

          <div className="relative mx-auto aspect-[16/14] w-full max-w-2xl">
            <Arch
              height={1400}
              strokeWidth={9}
              className="absolute left-[16%] top-0 w-[68%] fill-paper text-ink"
            />
            {/* eslint-disable-next-line @next/next/no-img-element -- a vector file, with nothing to optimise */}
            <img
              src="/brand/emblem.svg"
              alt=""
              width={400}
              height={400}
              className="absolute left-[38.5%] top-[8%] w-[23%]"
            />
            <Image
              src="/hero/lineup.webp"
              alt="AL-JOOZ almond oil, Mamra almonds, saffron, Shahi Kahwa, Black Forest honey and gulkand"
              width={1600}
              height={1000}
              priority
              fetchPriority="high"
              sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw"
              className="absolute bottom-0 h-auto w-full"
            />
          </div>
        </div>
      </div>
      <BadamBorder />
    </section>
  );
}
