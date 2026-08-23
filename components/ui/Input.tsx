'use client';

import { useId } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/utils/cn';

const fieldStyles =
  'w-full border border-line bg-white px-4 text-[0.95rem] text-text placeholder:text-muted/60 ' +
  'transition-colors focus:border-ink focus:outline-none disabled:bg-paper-deep disabled:text-muted';

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: (props: { id: string; describedBy: string | undefined; invalid: boolean }) => React.ReactNode;
  className?: string;
}

/** Shared label/hint/error scaffolding so every field is announced the same way. */
function FieldShell({ label, error, hint, required, children, className }: FieldShellProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-xs uppercase tracking-[0.14em] text-muted">
        {label}
        {required ? <span className="ml-1 text-gold-ink" aria-hidden="true">*</span> : null}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {hint && !error ? (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type InputProps = Omit<ComponentPropsWithoutRef<'input'>, 'id'> & {
  label: string;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
};

export function Input({ label, error, hint, wrapperClassName, className, ...rest }: InputProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} required={rest.required} className={wrapperClassName}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          className={cn(fieldStyles, 'h-11', invalid && 'border-red-700', className)}
          {...rest}
        />
      )}
    </FieldShell>
  );
}

type SelectProps = Omit<ComponentPropsWithoutRef<'select'>, 'id'> & {
  label: string;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
};

export function Select({ label, error, hint, wrapperClassName, className, children, ...rest }: SelectProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} required={rest.required} className={wrapperClassName}>
      {({ id, describedBy, invalid }) => (
        <select
          id={id}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          className={cn(fieldStyles, 'h-11 appearance-none pr-9', invalid && 'border-red-700', className)}
          {...rest}
        >
          {children}
        </select>
      )}
    </FieldShell>
  );
}

type TextareaProps = Omit<ComponentPropsWithoutRef<'textarea'>, 'id'> & {
  label: string;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
};

export function Textarea({ label, error, hint, wrapperClassName, className, ...rest }: TextareaProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} required={rest.required} className={wrapperClassName}>
      {({ id, describedBy, invalid }) => (
        <textarea
          id={id}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          className={cn(fieldStyles, 'py-3', invalid && 'border-red-700', className)}
          {...rest}
        />
      )}
    </FieldShell>
  );
}
