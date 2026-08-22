import { cn } from '@/lib/utils/cn';

/**
 * Star rating. Rendered only where a real rating exists — the catalogue ships
 * with no reviews, so nothing on the site currently mounts this with a value.
 */
export function Rating({
  value,
  count,
  size = 'sm',
  className,
}: {
  value: number;
  count?: number;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const dimension = size === 'sm' ? 13 : 17;
  const label = `${value.toFixed(1)} out of 5${count !== undefined ? ` from ${count} reviews` : ''}`;

  return (
    <span className={cn('inline-flex items-center gap-1.5', className)} aria-label={label}>
      <span className="inline-flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg key={star} width={dimension} height={dimension} viewBox="0 0 20 20">
            <defs>
              <linearGradient id={`star-${star}-${Math.round(value * 10)}`}>
                <stop offset={`${Math.max(0, Math.min(1, value - star + 1)) * 100}%`} stopColor="#C08A2E" />
                <stop offset="0%" stopColor="#DFD8CB" />
              </linearGradient>
            </defs>
            <path
              d="M10 1.6l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.2l-4.94 2.6.94-5.5-4-3.9 5.53-.8z"
              fill={`url(#star-${star}-${Math.round(value * 10)})`}
            />
          </svg>
        ))}
      </span>
      <span className="text-xs text-muted">
        {value.toFixed(1)}
        {count !== undefined ? ` (${count})` : ''}
      </span>
    </span>
  );
}
