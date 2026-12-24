import { cn } from '@/lib/utils/cn';

/** A flat tag. */
export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-block rounded-full bg-ink px-2.5 py-0.5 text-sm font-semibold text-paper', className)}>
      {children}
    </span>
  );
}
