import { cn } from '@/lib/utils/cn';

/** The thin gold hairline used to separate editorial blocks. */
export function GoldRule({ className }: { className?: string }) {
  return <div className={cn('gold-rule', className)} aria-hidden="true" />;
}
