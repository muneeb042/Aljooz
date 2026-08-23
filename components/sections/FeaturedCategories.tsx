import Image from 'next/image';
import Link from 'next/link';
import type { Category, Product } from '@/lib/commerce/types';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';

/** Picks the best available photograph to represent a category. */
function coverFor(category: Category, products: Product[]) {
  const inCategory = products.filter((p) => p.categoryId === category.id);
  const withPhoto = inCategory.find((p) => !p.images[0].isPlaceholder) ?? inCategory[0];
  return withPhoto?.images[0];
}

export function FeaturedCategories({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const kitchen = categories.filter((c) => c.group === 'kitchen');
  const more = categories.filter((c) => c.group === 'more');

  return (
    <section className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="The Kashmiri Kitchen"
          title="Six things Kashmir does better than anywhere."
          description="Start with what the valley is known for — the orchards, the saffron fields and the spice that goes into a Kashmiri kitchen."
        />

        <div className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {kitchen.map((category) => {
            const cover = coverFor(category, products);
            return (
              <Link key={category.slug} href={`/shop/${category.slug}`} className="group block">
                <div className="relative aspect-5/4 overflow-hidden bg-paper-deep">
                  {cover ? (
                    <Image
                      src={cover.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                      placeholder="blur"
                      blurDataURL={cover.blurDataURL}
                      className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.05] motion-reduce:transform-none"
                    />
                  ) : null}
                </div>
                <h3 className="mt-4 font-display text-2xl text-ink transition-colors group-hover:text-gold-ink">
                  {category.name}
                </h3>
                <p className="mt-1 text-[0.85rem] leading-relaxed text-muted">{category.tagline}</p>
              </Link>
            );
          })}
        </div>

        <div className="mt-20 border-t border-line pt-12">
          <SectionHeading
            eyebrow="More from Kashmir"
            title="Beyond the kitchen."
            description="Oils pressed from the same kernels, saffron on the skin rather than in the pot, and an attar for the evening."
          />
          <div className="mt-9 grid gap-x-5 gap-y-8 grid-cols-2 lg:grid-cols-4">
            {more.map((category) => {
              const cover = coverFor(category, products);
              return (
                <Link key={category.slug} href={`/shop/${category.slug}`} className="group block">
                  <div className="relative aspect-square overflow-hidden bg-paper-deep">
                    {cover ? (
                      <Image
                        src={cover.src}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 22vw, 45vw"
                        placeholder="blur"
                        blurDataURL={cover.blurDataURL}
                        className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.05] motion-reduce:transform-none"
                      />
                    ) : null}
                  </div>
                  <h3 className="mt-3 font-display text-lg text-ink transition-colors group-hover:text-gold-ink">
                    {category.name}
                  </h3>
                </Link>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
