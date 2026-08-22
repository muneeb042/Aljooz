import { cn } from '@/lib/utils/cn';

/** Editorial body copy: measured line length, generous leading. */
export function Prose({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('max-w-[68ch] space-y-5 text-[1.02rem] leading-[1.75] text-muted', className)}>
      {children}
    </div>
  );
}
