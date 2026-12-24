import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import { business } from '@/content/business';

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn('poster text-[2.1rem] text-ink', className)}
      aria-label={`${business.name} home`}
    >
      AL-JOOZ
    </Link>
  );
}
