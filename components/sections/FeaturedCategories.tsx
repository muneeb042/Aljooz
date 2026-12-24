import Image from 'next/image';
import Link from 'next/link';
import type { Category, Product, ProductImage } from '@/lib/commerce/types';
import { Container } from '@/components/ui/Container';
import { toneFor } from '@/content/tones';
import { cn } from '@/lib/utils/cn';
import { SectionHeading } from '@/components/ui/SectionHeading';

interface Tile {
  href: string;
  name: string;
  count: number;
  image: ProductImage | undefined;
  tone: string;
  /** A full-frame photograph rather than a cut-out pack. */
  photo: boolean;
}

/** Covers chosen so that the four products above are not simply shown again. */
const COVERS: Record<string, string> = {
  'dry-fruits': 'kashmiri-mamra-badam',
  honey: 'saffron-honey',
  'tea-kahwa': 'kashmiri-shahi-kahwa-sugar-free',
  spices: 'masala-tikki',
};

function coverFor(products: Product[]): ProductImage | undefined {
  const chosen = products.find((p) => COVERS[p.categoryId] === p.slug);
  if (chosen) return chosen.images[0];
  // Saffron is one product: its stacked jars, not the open one.
  if (products.length === 1 && products[0].categoryId === 'saffron') return products[0].images[2];
  return (products.find((p) => !p.images[0].isPlaceholder && !p.images[0].isStock) ?? products[0])
    ?.images[0];
}

export function FeaturedCategories({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const held = (ids: string[]) => products.filter((p) => ids.includes(p.categoryId));
  const more = categories.filter((c) => c.group === 'more');
  const moreProducts = held(more.map((c) => c.id));

  const tiles: Tile[] = categories
    .filter((c) => c.group === 'kitchen')
    .map((category) => {
      const inCategory = held([category.id]);
      return {
        href: `/shop/${category.slug}`,
        name: category.name,
        count: inCategory.length,
        image: coverFor(inCategory),
        tone: toneFor(category.id),
        photo: category.id === 'pulses-grains',
      };
    });

  if (moreProducts.length > 0) {
    tiles.push({
      href: `/shop?${more.map((c) => `category=${c.id}`).join('&')}`,
      name: 'Oils, skincare and more',
      count: moreProducts.length,
      image: coverFor(moreProducts),
      tone: 'bg-lilac',
      photo: false,
    });
  }

  return (
    <section className="pt-16 sm:pt-24">
      <Container size="wide">
        <SectionHeading title="Shop by category" />
      </Container>
      <ul className="mt-7 sm:mt-10 sm:grid sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <li key={tile.href} className={cn('overflow-hidden', tile.tone)}>
            <Link
              href={tile.href}
              className="group relative flex h-32 items-center justify-between pl-5 sm:block sm:h-auto sm:aspect-square sm:p-6"
            >
              <span className="relative z-10 text-ink">
                <span className="poster block max-w-[13ch] text-4xl sm:max-w-[8ch] underline-offset-4 decoration-3 group-hover:underline sm:text-6xl">
                  {tile.name}
                </span>
                <span className="mt-2 block font-semibold">
                  {tile.count} {tile.count === 1 ? 'product' : 'products'}
                </span>
              </span>
              {tile.image ? (
                <span
                  className={cn(
                    'relative block h-32 w-36 shrink-0 sm:absolute sm:bottom-0 sm:right-0',
                    tile.photo ? 'sm:h-1/2 sm:w-full' : 'sm:h-[68%] sm:w-[62%]',
                  )}
                >
                  <Image
                    src={tile.image.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 16vw, (min-width: 640px) 30vw, 40vw"
                    className={cn(
                      'transition-transform duration-500 ease-out-soft group-hover:scale-104',
                      tile.photo ? 'object-cover' : 'object-contain sm:object-cover',
                    )}
                  />
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
