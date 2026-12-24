import Image from 'next/image';
import Link from 'next/link';
import type { Category, Product, ProductImage } from '@/lib/commerce/types';
import { Container } from '@/components/ui/Container';
import { ArchFrame } from '@/components/brand/Arch';
import { SectionHeading } from '@/components/ui/SectionHeading';

interface Tile {
  href: string;
  name: string;
  count: number;
  image: ProductImage | undefined;
}

/** A pack shot where the category has one, an ingredient photograph if not. */
function coverFor(products: Product[]): ProductImage | undefined {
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
      };
    });

  if (moreProducts.length > 0) {
    tiles.push({
      href: `/shop?${more.map((c) => `category=${c.id}`).join('&')}`,
      name: 'Oils, skincare and more',
      count: moreProducts.length,
      image: coverFor(moreProducts),
    });
  }

  return (
    <section className="py-14 sm:py-16">
      <Container>
        <SectionHeading title="Shop by category" />
        <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 md:grid-cols-4">
          {tiles.map((tile) => (
            <li key={tile.href}>
              <Link href={tile.href} className="group block">
                <ArchFrame>
                  {tile.image ? (
                    <Image
                      src={tile.image.src}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 24vw, 45vw"
                      className="object-cover"
                    />
                  ) : null}
                </ArchFrame>
                <span className="mt-4 block text-center text-lg font-semibold leading-snug text-ink group-hover:underline group-hover:underline-offset-4">
                  {tile.name}
                </span>
                <span className="block text-center text-muted">
                  {tile.count} {tile.count === 1 ? 'product' : 'products'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
