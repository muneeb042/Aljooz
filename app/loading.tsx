import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';

/**
 * The fallback while a route segment streams in.
 *
 * Most of this site is prerendered and never shows it. The pages that do are
 * the ones that render on demand — the shop, a category, search and checkout —
 * and each of those has a closer-fitting skeleton of its own. This is the
 * generic backstop.
 */
export default function Loading() {
  return (
    <Container className="py-16 sm:py-20">
      <div className="space-y-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 w-2/3 max-w-md" />
        <Skeleton className="h-4 w-full max-w-xl" />
        <Skeleton className="h-4 w-4/5 max-w-lg" />
      </div>
      {/* The skeleton is decorative; this is what a screen reader hears. */}
      <p className="sr-only" role="status">
        Loading.
      </p>
    </Container>
  );
}
