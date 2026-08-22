'use client';

import { useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils/cn';

export interface ProductTab {
  id: string;
  label: string;
  content: React.ReactNode;
}

/**
 * The detail sections, as an ARIA tab list.
 *
 * Selection follows focus, which is the pattern for tabs whose panels are
 * already loaded: one tab stop, arrow keys to move, Home/End for the ends.
 */
export function ProductTabs({ tabs, className }: { tabs: ProductTab[]; className?: string }) {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);

  function go(index: number) {
    const next = (index + tabs.length) % tabs.length;
    setActive(next);
    buttons.current[next]?.focus();
  }

  function onKeyDown(event: React.KeyboardEvent) {
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        go(active + 1);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        go(active - 1);
        break;
      case 'Home':
        event.preventDefault();
        go(0);
        break;
      case 'End':
        event.preventDefault();
        go(tabs.length - 1);
        break;
    }
  }

  const current = tabs[active];

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label="Product details"
        onKeyDown={onKeyDown}
        className="no-scrollbar -mx-5 flex gap-7 overflow-x-auto border-b border-line px-5 sm:mx-0 sm:px-0"
      >
        {tabs.map((tab, index) => {
          const selected = index === active;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                buttons.current[index] = node;
              }}
              id={`${baseId}-tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              // Roving tabindex: one stop for the whole list.
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              className={cn(
                'relative shrink-0 whitespace-nowrap py-4 text-xs uppercase tracking-[0.14em] transition-colors',
                selected ? 'text-ink' : 'text-muted hover:text-ink',
              )}
            >
              {tab.label}
              {selected ? (
                <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-px bg-ink" />
              ) : null}
            </button>
          );
        })}
      </div>

      <div
        id={`${baseId}-panel-${current.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${current.id}`}
        tabIndex={0}
        className="pt-7 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        {current.content}
      </div>
    </div>
  );
}
