import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import { business } from '@/content/business';

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn('text-2xl font-bold leading-none tracking-[0.02em] text-ink', className)}
      aria-label={`${business.name} home`}
    >
      AL-JOOZ
    </Link>
  );
}
