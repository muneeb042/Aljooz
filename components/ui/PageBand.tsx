import { Container } from './Container';
import { cn } from '@/lib/utils/cn';

/** A page title on a full-width block of its category's colour. */
export function PageBand({
  title,
  description,
  tone,
  above,
}: {
  title: string;
  description?: React.ReactNode;
  tone: string;
  /** A link back up, over the title. */
  above?: React.ReactNode;
}) {
  return (
    <div className={cn('py-10 sm:py-16', tone)}>
      <Container>
        {above}
        <h1 className="poster max-w-[18ch] text-6xl text-ink sm:text-8xl lg:text-9xl">{title}</h1>
        {description ? (
          <div className="mt-5 max-w-2xl text-lg font-medium text-ink">{description}</div>
        ) : null}
      </Container>
    </div>
  );
}
