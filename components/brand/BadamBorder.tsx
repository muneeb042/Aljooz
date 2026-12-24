import { cn } from '@/lib/utils/cn';

/**
 * A row of butas, as along the end of a Kashmiri shawl. Kashmiri papier-mache
 * painters call the shape badam tarah, the almond pattern. Each holds a saffron
 * crocus. Drawn for AL-JOOZ; the file is public/brand/badam-border.svg.
 */
export function BadamBorder({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('badam-border h-20 sm:h-28', className)} />;
}
