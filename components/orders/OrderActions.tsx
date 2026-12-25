'use client';

import { useActionState } from 'react';
import { orderAction } from '@/app/orders/actions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { OrderStatus } from '@/lib/orders/types';

/** What can be done next with one order. Each press is checked again on the server. */
export function OrderActions({
  number,
  status,
  needsSettling,
  canTestRefund,
  emailsFailed,
}: {
  number: string;
  status: OrderStatus;
  needsSettling: boolean;
  canTestRefund: boolean;
  emailsFailed: boolean;
}) {
  const [state, action, pending] = useActionState(orderAction, {});

  const button = (intent: string, label: string, primary = false) => (
    <Button
      type="submit"
      name="intent"
      value={intent}
      size="lg"
      variant={primary ? 'primary' : 'secondary'}
      disabled={pending}
    >
      {label}
    </Button>
  );

  return (
    <div className="mt-6 space-y-5">
      <p role="alert" className="text-red-800">
        {state.error}
      </p>

      {status === 'packed' ? (
        <form action={action} className="space-y-4 bg-paper-deep p-5">
          <input type="hidden" name="number" value={number} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Courier" name="courier" maxLength={60} required />
            <Input label="Tracking number" name="tracking" maxLength={60} required />
          </div>
          {button('ship', 'Mark as shipped', true)}
          <p className="text-sm text-muted">This emails the customer both details.</p>
        </form>
      ) : null}

      <form action={action} className="flex flex-wrap gap-3 empty:hidden">
        <input type="hidden" name="number" value={number} />
        {status === 'paid' ? button('pack', 'Mark as packed', true) : null}
        {status === 'packed' ? button('unpack', 'Not packed after all') : null}
        {needsSettling ? button('settled', 'I have settled this') : null}
        {emailsFailed ? button('retry-emails', 'Send failed emails again') : null}
        {canTestRefund ? button('test-refund', 'Pretend it was refunded') : null}
      </form>
    </div>
  );
}
