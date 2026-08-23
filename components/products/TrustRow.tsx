import { cn } from '@/lib/utils/cn';

/**
 * The four claims the packaging supports, and no others.
 *
 * AL-JOOZ's own product copy asserts more than this in places — "organic",
 * "lab tested", "non-GMO". Those stay inside the verbatim product prose where
 * the brand wrote them; they are not repeated here as if the store had
 * verified them. See the spec for the standing list.
 */
const CLAIMS = [
  'Product of Kashmir, India',
  'Hygienically Packed',
  'Secure Packaging',
  'Pan-India Delivery',
] as const;

export function TrustRow({ className }: { className?: string }) {
  return (
    <ul
      className={cn(
        'grid grid-cols-2 gap-x-4 gap-y-3 border-y border-line py-4 text-[0.7rem] uppercase tracking-[0.1em] text-muted',
        className,
      )}
    >
      {CLAIMS.map((claim) => (
        <li key={claim} className="flex items-center gap-2">
          <svg width="11" height="9" viewBox="0 0 11 9" aria-hidden="true" className="shrink-0 text-gold-ink">
            <path d="M1 4.6L4 7.6 10 1" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </svg>
          {claim}
        </li>
      ))}
    </ul>
  );
}
