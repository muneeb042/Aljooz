import { Container } from '@/components/ui/Container';
import { Skeleton, ProductCardSkeleton } from '@/components/ui/Skeleton';

/**
 * The shop and every category page render on demand, because the filter state
 * lives in the query string — so this is the skeleton visitors actually see.
 * It mirrors the real layout: filter rail on the left, grid on the right, so
 * nothing jumps when the products arrive.
 */
export default function ShopLoading() {
  return (
    <Container className="py-12 sm:py-16">
      <div className="space-y-4">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>

      <Skeleton className="my-10 h-px w-full" />

      <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14">
        <div className="hidden space-y-6 lg:block">
          {[0, 1, 2].map((group) => (
            <div key={group} className="space-y-3">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))}
        </div>

        <div>
          <Skeleton className="h-9 w-full max-w-sm" />
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((card) => (
              <ProductCardSkeleton key={card} />
            ))}
          </div>
        </div>
      </div>

      <p className="sr-only" role="status">
        Loading products.
      </p>
    </Container>
  );
}
