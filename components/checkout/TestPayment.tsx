'use client';

import { useActionState } from 'react';
import { testPayAction } from '@/app/checkout/order/[token]/actions';
import { Button } from '@/components/ui/Button';

/** The stand-in for Razorpay's window, with a button for each way it can end. */
export function TestPayment({ token, total, expired }: { token: string; total: string; expired: boolean }) {
  const [state, action, pending] = useActionState(testPayAction, {});

  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="token" value={token} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" name="intent" value="pay" size="lg" disabled={pending}>
          Pretend to pay {total}
        </Button>
        <Button type="submit" name="intent" value="fail" variant="secondary" size="lg" disabled={pending}>
          Pretend it fails
        </Button>
        {expired ? (
          <Button type="submit" name="intent" value="late" variant="secondary" size="lg" disabled={pending}>
            Pretend it arrives late
          </Button>
        ) : (
          <Button type="submit" name="intent" value="expire" variant="secondary" size="lg" disabled={pending}>
            Skip the 30 minutes
          </Button>
        )}
      </div>
      <p role="alert" className="mt-3 text-sm text-red-800">
        {state.error}
      </p>
    </form>
  );
}
