import { cn } from '@/lib/utils/cn';

/**
 * The scalloped arch that frames the label on the AL-JOOZ kahwa tin, traced
 * from it and drawn 1000 units wide. `public/brand/arch-mask.svg` is the same
 * shape at 4:5, for cutting a photograph to it.
 */
const TOP =
  'Q24 600 26 575C22 520 8 460 0 402Q30 398 30 370C12 325 10 285 34 257C28 212 48 180 88 182C92 138 136 116 170 141C178 80 248 64 282 97C318 46 384 54 432 43C470 34 490 22 500 0C510 22 530 34 568 43C616 54 682 46 718 97C752 64 822 80 830 141C864 116 908 138 912 182C952 180 972 212 966 257C990 285 988 325 970 370Q970 398 1000 402C992 460 978 520 974 575Q976 600 1000 600';

/** `height` is in the same units as the 1000-unit width. */
export function Arch({
  height,
  className,
  strokeWidth = 8,
}: {
  height: number;
  className?: string;
  strokeWidth?: number;
}) {
  const edge = strokeWidth;
  return (
    <svg
      viewBox={`${-edge} ${-edge * 2} ${1000 + edge * 2} ${height + edge * 3}`}
      className={className}
      aria-hidden="true"
    >
      <path
        d={`M0 ${height}V600${TOP}V${height}Z`}
        fill="inherit"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A 4:5 photograph seen through the arch, with the tin's gold line round it. */
export function ArchFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn('relative block aspect-4/5', className)}>
      <span className="arch-mask absolute inset-0 bg-paper-deep">{children}</span>
      <Arch
        height={1250}
        strokeWidth={12}
        className="pointer-events-none absolute -inset-[1.2%] h-[102.4%] w-[102.4%] fill-none text-gold"
      />
    </span>
  );
}
