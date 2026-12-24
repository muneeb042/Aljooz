import { cn } from '@/lib/utils/cn';

/** A flat yellow tag, the same yellow as the pack labels. */
export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-block bg-gold px-2 py-0.5 text-sm font-medium text-ink', className)}>
      {children}
    </span>
  );
}
