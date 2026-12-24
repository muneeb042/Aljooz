import type { Metadata } from 'next';
import { repo } from '@/lib/commerce/local';
import { Hero } from '@/components/sections/Hero';
import { FeaturedCategories } from '@/components/sections/FeaturedCategories';
import { Bestsellers } from '@/components/sections/Bestsellers';
import { StoryBand } from '@/components/sections/StoryBand';
import { OrderFacts } from '@/components/sections/OrderFacts';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  // No `title`: the homepage keeps the root layout's default.
  description:
    'Kashmiri walnut kernels, Mamra almonds, saffron, raw honey and Shahi Kahwa, packed in Budgam and delivered across India.',
  path: '/',
});

const NAMED = [
  'kashmiri-walnut-kernels',
  'kashmiri-saffron',
  'black-forest-honey-500g',
  'kashmiri-shahi-kahwa',
];

export default function HomePage() {
  const products = repo.getProducts();
  // The four things the headline names, in its order.
  const named = NAMED.flatMap((slug) => products.find((p) => p.slug === slug) ?? []);
  const chillies = products.find((p) => p.slug === 'kashmiri-whole-chilli')?.images[0];

  return (
    <>
      <Hero productCount={products.length} featured={named} />
      <FeaturedCategories categories={repo.getCategories()} products={products} />
      <Bestsellers products={repo.getBestsellers()} />
      {chillies ? <StoryBand photo={chillies} /> : null}
      <OrderFacts />
    </>
  );
}
