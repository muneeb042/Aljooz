import type { Metadata } from 'next';
import { repo } from '@/lib/commerce/local';
import { Hero } from '@/components/sections/Hero';
import { TrustStrip } from '@/components/sections/TrustStrip';
import { FeaturedCategories } from '@/components/sections/FeaturedCategories';
import { Bestsellers } from '@/components/sections/Bestsellers';
import { ValleyStory } from '@/components/sections/ValleyStory';
import { KashmirStory } from '@/components/sections/KashmirStory';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  // No `title`: the homepage keeps the root layout's default, which already
  // reads "AL-JOOZ — Naturally Premium" rather than naming the brand twice.
  description:
    'Kashmiri walnut kernels, Mamra almonds, hand-harvested saffron, raw honey and Shahi Kahwa. Sourced at origin in Kashmir and delivered across India.',
  path: '/',
});

/** Pulls a named product's photograph for use in an editorial section. */
function photoOf(slug: string, index = 0) {
  const product = repo.getProduct(slug);
  if (!product) throw new Error(`Homepage expected product "${slug}" to exist`);
  return product.images[Math.min(index, product.images.length - 1)];
}

export default function HomePage() {
  const categories = repo.getCategories();
  const products = repo.getProducts();
  const bestsellers = repo.getBestsellers();

  return (
    <>
      <Hero image={photoOf('kashmiri-shahi-kahwa')} />
      <TrustStrip />
      <FeaturedCategories categories={categories} products={products} />
      <Bestsellers products={bestsellers} />
      <ValleyStory image={photoOf('kashmiri-walnut-kernels')} />
      <KashmirStory image={photoOf('kashmiri-saffron')} />
    </>
  );
}
