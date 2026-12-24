import Image from 'next/image';
import { Button } from '@/components/ui/Button';

/**
 * The packs themselves on the yellow of their own labels. The picture is a cut
 * of the real pack photographs side by side; it is the page's largest element,
 * so it alone loads with priority.
 */
export function Hero({ productCount }: { productCount: number }) {
  return (
    <section className="overflow-hidden bg-gold">
      <div className="mx-auto grid max-w-7xl items-end gap-8 px-5 pt-12 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:pt-14">
        <div className="lg:self-center lg:pb-16">
          <h1 className="font-display text-[2.6rem] leading-[1.02] text-ink sm:text-6xl">
            Walnuts, saffron, honey and kahwa from Kashmir
          </h1>
          <p className="mt-5 max-w-md text-lg text-ink">
            Packed in Chadoora, Budgam. Delivered across India.
          </p>
          <Button href="/shop" size="lg" className="mt-7">
            Shop all {productCount} products
          </Button>
        </div>
        <Image
          src="/hero/lineup.webp"
          alt="AL-JOOZ almond oil, Mamra almonds, saffron, Shahi Kahwa, Black Forest honey and gulkand"
          width={1600}
          height={1000}
          priority
          fetchPriority="high"
          sizes="(min-width: 1280px) 720px, (min-width: 1024px) 56vw, 100vw"
          className="h-auto w-full"
        />
      </div>
    </section>
  );
}
