import { cn } from '@/lib/utils/cn';

/** Page gutter. `wide` is for full-bleed editorial rows, `narrow` for prose. */
export function Container({
  children,
  size = 'default',
  className,
}: {
  children: React.ReactNode;
  size?: 'narrow' | 'default' | 'wide';
  className?: string;
}) {
  const widths = {
    narrow: 'max-w-3xl',
    default: 'max-w-[1600px]',
    wide: 'max-w-[1600px]',
  } as const;
  return <div className={cn('mx-auto w-full px-5 sm:px-8', widths[size], className)}>{children}</div>;
}
