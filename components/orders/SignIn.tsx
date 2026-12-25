'use client';

import { useActionState } from 'react';
import { signInAction, type SignInState } from '@/app/orders/actions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const START: SignInState = { step: 'email', email: '' };

export function SignIn() {
  const [state, action, pending] = useActionState(signInAction, START);

  if (state.step === 'email') {
    return (
      <form action={action} noValidate className="mt-6 space-y-5">
        <Input
          key="email"
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.email}
          error={state.error}
          required
        />
        <Button type="submit" name="intent" value="email" size="lg" fullWidth disabled={pending}>
          {pending ? 'Sending…' : 'Email me a code'}
        </Button>
      </form>
    );
  }

  return (
    <div className="mt-6 space-y-5">
      {state.shownCode ? (
        <p role="status" className="bg-tint px-5 py-4 text-text">
          Your code is <strong className="text-2xl tabular-nums">{state.shownCode}</strong>
          <span className="mt-1 block">
            This trial copy sends no emails, so type it in below. It works for 10 minutes.
          </span>
        </p>
      ) : (
        <p role="status" className="text-muted">
          If {state.email} may open this page, a 6-digit code is on its way. It works for 10
          minutes.
        </p>
      )}
      <form action={action} noValidate className="space-y-5">
        <Input
          key="code"
          label="6-digit code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          error={state.error}
          required
        />
        <Button type="submit" name="intent" value="code" size="lg" fullWidth disabled={pending}>
          {pending ? 'Checking…' : 'Sign in'}
        </Button>
      </form>
      <form action={action}>
        <Button type="submit" name="intent" value="restart" variant="ghost" disabled={pending}>
          Use another email or get a new code
        </Button>
      </form>
    </div>
  );
}
