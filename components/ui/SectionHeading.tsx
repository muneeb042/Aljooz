import { cn } from '@/lib/utils/cn';

/** A page or section title, with one optional supporting line. */
export function SectionHeading({
  title,
  description,
  as: Heading = 'h2',
  className,
}: {
  title: string;
  description?: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}) {
  return (
    <div className={cn(Heading === 'h1' && 'mb-8', className)}>
      <Heading
        className={cn(
          'font-display leading-[1.1] text-ink',
          Heading === 'h1' ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl',
        )}
      >
        {title}
      </Heading>
      {description ? <p className="mt-2 max-w-2xl text-muted">{description}</p> : null}
    </div>
  );
}
