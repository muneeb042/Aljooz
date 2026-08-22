'use client';

import { useId, useRef } from 'react';
import { useModalBehaviour } from '@/lib/hooks/use-modal-behaviour';
import { cn } from '@/lib/utils/cn';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** 'right' for the cart, 'bottom' for mobile filter sheets. */
  side?: 'right' | 'bottom';
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

/**
 * Accessible slide-over. Traps focus while open, restores it on close, and
 * closes on Escape or a backdrop click.
 */
export function Drawer({
  open,
  onClose,
  title,
  side = 'right',
  children,
  footer,
  className,
}: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useModalBehaviour({ open, onClose, panelRef });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-ink/45 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'absolute bg-paper shadow-2xl flex flex-col outline-none',
          side === 'right'
            ? 'right-0 top-0 h-full w-full max-w-md animate-[aljooz-fade-in_0.25s_ease-out]'
            : 'inset-x-0 bottom-0 max-h-[85vh] rounded-t-lg animate-fade-up',
          className,
        )}
      >
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id={titleId} className="font-display text-2xl text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-ink"
            aria-label={`Close ${title.toLowerCase()}`}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path
                d="M2 2l14 14M16 2L2 16"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>

        {footer ? <div className="border-t border-line px-5 py-4">{footer}</div> : null}
      </div>
    </div>
  );
}
