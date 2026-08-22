'use client';

import { useRef } from 'react';
import { useModalBehaviour } from '@/lib/hooks/use-modal-behaviour';
import { cn } from '@/lib/utils/cn';

/**
 * A centred modal surface, anchored towards the top so the page behind stays
 * partly visible — right for a search palette, where the shopper has not left
 * what they were doing.
 *
 * Shares its focus trap, Escape handling and focus restoration with the cart
 * drawer via `useModalBehaviour`.
 */
export function Modal({
  open,
  onClose,
  label,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  /** Accessible name, for surfaces with no visible heading of their own. */
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useModalBehaviour({ open, onClose, panelRef });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-ink/50 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={cn(
          'absolute inset-x-0 top-0 mx-auto flex max-h-[85vh] w-full flex-col bg-paper shadow-2xl outline-none',
          'sm:top-[8vh] sm:max-w-2xl',
          'animate-fade-up',
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
