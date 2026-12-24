import type { Metadata } from 'next';
import { repo } from '@/lib/commerce/local';
import { Hero } from '@/components/sections/Hero';
import { FeaturedCategories } from '@/components/sections/FeaturedCategories';
import { Bestsellers } from '@/components/sections/Bestsellers';
import { OrderFacts } from '@/components/sections/OrderFacts';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  // No `title`: the homepage keeps the root layout's default.
  description:
    'Kashmiri walnut kernels, Mamra almonds, saffron, raw honey and Shahi Kahwa, packed in Budgam and delivered across India.',
  path: '/',
});

export default function HomePage() {
  const products = repo.getProducts();

  return (
    <>
      <Hero productCount={products.length} />
      <FeaturedCategories categories={repo.getCategories()} products={products} />
      <Bestsellers products={repo.getBestsellers()} />
      <OrderFacts />
    </>
  );
}
