import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/commerce/types';
import { Button } from '@/components/ui/Button';
import { toneFor } from '@/content/tones';
import { formatINR } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

/** The headline, and the four products it names, each on its own colour. */
export function Hero({ productCount, featured }: { productCount: number; featured: Product[] }) {
  return (
    <section>
      <div className="mx-auto max-w-[1600px] px-5 pb-7 pt-6 sm:px-8 lg:pb-9 lg:pt-8">
        <h1 className="poster text-[clamp(3.9rem,11.2vw,10.6rem)] text-ink">
          Walnuts, saffron, honey and kahwa from Kashmir
        </h1>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <p className="text-lg font-medium text-text sm:text-xl">
            Packed in Chadoora, Budgam. Delivered across India.
          </p>
          <Button href="/shop" size="lg">
            Shop all {productCount} products
          </Button>
        </div>
      </div>

      <ul className="grid grid-cols-2 lg:grid-cols-4">
        {featured.map((product, index) => (
          <li key={product.id} className={toneFor(product.categoryId)}>
            <Link href={`/product/${product.slug}`} className="group block">
              <span className="relative block aspect-4/5 overflow-hidden">
                <Image
                  src={product.images[0].src}
                  alt={index === 0 ? product.images[0].alt : ''}
                  fill
                  priority
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-104"
                />
              </span>
              <span className="flex flex-wrap items-baseline justify-between gap-x-3 px-4 pb-4 font-semibold text-ink sm:px-6 sm:pb-6 sm:text-lg">
                <span className={cn('underline-offset-4 group-hover:underline')}>{product.name}</span>
                <span className="tabular-nums">{formatINR(product.variants[0].price)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
