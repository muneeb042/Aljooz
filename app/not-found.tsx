import Link from 'next/link';
import type { Metadata } from 'next';

import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { GoldRule } from '@/components/brand/GoldRule';
import { kitchenCategories } from '@/content/categories';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Page not found',
  description: 'That page is not here. The whole AL-JOOZ range is a click away.',
  path: '/404',
  noIndex: true,
});

/**
 * 404.
 *
 * A dead end is the one page where a visitor most needs somewhere to go, so
 * this offers the shop, the story and the kitchen categories by name rather
 * than a lone "go home" button.
 */
export default function NotFound() {
  return (
    <Container size="narrow" className="py-20 text-center sm:py-28">
      <p className="text-xs uppercase tracking-[0.2em] text-gold-ink">Error 404</p>

      <h1 className="mt-5 font-display text-4xl font-light text-ink sm:text-5xl">
        We could not find that page
      </h1>

      <p className="mx-auto mt-5 max-w-md text-[0.95rem] leading-relaxed text-muted">
        It may have moved, or the link may be mistyped. Everything AL-JOOZ makes is still
        here — start from the shop, or search for what you were after.
      </p>

      <GoldRule className="mx-auto my-10 w-24" />

      <div className="flex flex-wrap justify-center gap-3">
        <Button href="/shop" size="lg">
          Shop the range
        </Button>
        <Button href="/search" variant="secondary" size="lg">
          Search
        </Button>
      </div>

      <nav aria-label="Categories" className="mt-14">
        <p className="text-xs uppercase tracking-[0.16em] text-muted">Or browse by kitchen</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2">
          {kitchenCategories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/shop/${category.slug}`}
                className="text-sm text-ink underline-offset-4 transition-colors hover:text-gold-ink hover:underline"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Container>
  );
}
