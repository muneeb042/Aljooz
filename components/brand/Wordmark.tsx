import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import { business } from '@/content/business';

/** The AL-JOOZ wordmark, set in the display serif with the packaging's letterspacing. */
export function Wordmark({
  onDark = false,
  withTagline = false,
  className,
}: {
  onDark?: boolean;
  withTagline?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      className={cn('inline-flex flex-col leading-none', className)}
      aria-label={`${business.name} — home`}
    >
      <span
        className={cn(
          'font-display text-2xl tracking-[0.2em] sm:text-[1.65rem]',
          onDark ? 'text-paper' : 'text-ink',
        )}
      >
        AL-JOOZ
      </span>
      {withTagline ? (
        <span
          className={cn(
            'mt-1 font-display text-[0.7rem] italic tracking-[0.08em]',
            onDark ? 'text-gold-light' : 'text-gold-ink',
          )}
        >
          {business.tagline}
        </span>
      ) : null}
    </Link>
  );
}
