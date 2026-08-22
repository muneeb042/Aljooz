import Link from 'next/link';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'onDark' | 'light';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 font-sans font-medium tracking-wide ' +
  'transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45 ' +
  'whitespace-nowrap select-none';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-paper hover:bg-ink-soft',
  secondary: 'border border-ink/25 text-ink hover:border-ink hover:bg-ink/5',
  ghost: 'text-ink underline-offset-4 hover:underline',
  onDark: 'border border-paper/40 text-paper hover:bg-paper hover:text-ink',
  // The inverse of `primary`, for the filled call to action on a dark ground.
  light: 'bg-paper text-ink hover:bg-gold-light',
};

// Minimum 44px tall at md and lg so mobile targets stay comfortable.
const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-xs uppercase tracking-[0.12em]',
  md: 'h-11 px-6 text-sm',
  lg: 'h-13 px-8 text-sm uppercase tracking-[0.14em]',
};

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
  className?: string;
}

type ButtonProps = CommonProps & ComponentPropsWithoutRef<'button'> & { href?: undefined };
type AnchorProps = CommonProps & Omit<ComponentPropsWithoutRef<'a'>, 'href'> & { href: string };

export function Button(props: ButtonProps | AnchorProps) {
  const { variant = 'primary', size = 'md', fullWidth, className, children, ...rest } = props;
  const classes = cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className);

  if ('href' in rest && typeof rest.href === 'string') {
    const { href, ...anchorProps } = rest as AnchorProps;
    return (
      <Link href={href} className={classes} {...anchorProps}>
        {children}
      </Link>
    );
  }

  const { type = 'button', ...buttonProps } = rest as ButtonProps;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
