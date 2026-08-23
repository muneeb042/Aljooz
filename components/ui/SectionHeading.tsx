import { cn } from '@/lib/utils/cn';

/**
 * The editorial section header used across the site: a small tracked eyebrow,
 * a serif title, and an optional supporting line.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  onDark = false,
  as: Heading = 'h2',
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  onDark?: boolean;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}) {
  return (
    <div className={cn(align === 'center' && 'text-center', className)}>
      {eyebrow ? (
        <p
          className={cn(
            'mb-3 text-[0.7rem] uppercase tracking-[0.22em]',
            onDark ? 'text-gold-light' : 'text-gold-ink',
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <Heading
        className={cn(
          'font-display text-3xl leading-[1.15] sm:text-4xl lg:text-[2.75rem]',
          onDark ? 'text-paper' : 'text-ink',
        )}
      >
        {title}
      </Heading>
      {description ? (
        <p
          className={cn(
            'mt-4 max-w-2xl text-[0.95rem] leading-relaxed',
            align === 'center' && 'mx-auto',
            onDark ? 'text-paper/70' : 'text-muted',
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
