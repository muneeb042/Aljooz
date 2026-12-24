import Link from 'next/link';
import type { Metadata } from 'next';

import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { kitchenCategories } from '@/content/categories';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Page not found',
  description: 'That page is not here.',
  path: '/404',
  noIndex: true,
});

/** A dead end is where a visitor most needs somewhere to go. */
export default function NotFound() {
  return (
    <div className="bg-apricot">
    <Container className="py-16 text-center sm:py-28">
      <h1 className="poster text-6xl text-ink sm:text-8xl">
        We could not find that page
      </h1>

      <p className="mt-5 text-lg font-medium text-ink">It may have moved, or the link may be mistyped.</p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button href="/shop" size="lg">
          Shop all products
        </Button>
        <Button href="/search" variant="secondary" size="lg">
          Search
        </Button>
      </div>

      <nav aria-label="Categories" className="mt-14">
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          {kitchenCategories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/shop/${category.slug}`}
                className="text-ink underline underline-offset-4"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Container>
    </div>
  );
}
