'use client';

import { useActionState } from 'react';
import { stockAction } from '@/app/orders/actions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function StockForm({ variantId, label, onHand }: { variantId: string; label: string; onHand: number }) {
  const [state, action, pending] = useActionState(stockAction, {});

  return (
    <form action={action} noValidate className="flex items-end gap-3">
      <input type="hidden" name="variant" value={variantId} />
      <input type="hidden" name="seen" value={onHand} />
      <Input
        // A new count from the server replaces whatever was typed.
        key={onHand}
        label={label}
        name="count"
        inputMode="numeric"
        defaultValue={onHand}
        error={state.error}
        wrapperClassName="min-w-0 flex-1"
      />
      <Button type="submit" variant="secondary" disabled={pending}>
        {pending ? 'Saving…' : 'Save'}
      </Button>
      <span role="status" className="sr-only">
        {state.done}
      </span>
    </form>
  );
}
