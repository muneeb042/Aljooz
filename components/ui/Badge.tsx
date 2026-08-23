import { cn } from '@/lib/utils/cn';

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'gold' | 'chinar' | 'muted';
  className?: string;
}) {
  const tones = {
    neutral: 'bg-ink text-paper',
    gold: 'bg-gold/12 text-gold-ink',
    chinar: 'bg-chinar/10 text-chinar',
    muted: 'bg-paper-deep text-muted',
  } as const;

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.14em]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
