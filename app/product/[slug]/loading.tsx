import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';

/**
 * All eighteen product pages prerender, so this shows only on a cold cache or
 * a revalidation. It still holds the two-column shape — gallery beside the
 * buy panel — so the page does not reflow when the real thing lands.
 */
export default function ProductLoading() {
  return (
    <>
      <Container className="py-6 sm:py-10">
        <Skeleton className="h-3 w-56" />
      </Container>

      <Container className="pb-16">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex gap-4">
            <div className="hidden w-20 shrink-0 space-y-3 sm:block">
              {[0, 1, 2].map((thumb) => (
                <Skeleton key={thumb} className="aspect-4/5 w-full" />
              ))}
            </div>
            <Skeleton className="aspect-4/5 flex-1" />
          </div>

          <div className="space-y-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-11 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-8 w-32" />
            <div className="flex gap-3 pt-2">
              {[0, 1, 2].map((size) => (
                <Skeleton key={size} className="h-11 w-24" />
              ))}
            </div>
            <Skeleton className="h-13 w-full" />
            <Skeleton className="h-13 w-full" />
          </div>
        </div>
      </Container>

      <p className="sr-only" role="status">
        Loading product.
      </p>
    </>
  );
}
