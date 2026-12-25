'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { confirmPayment, startPayment } from '@/app/checkout/order/[token]/actions';
import { Button } from '@/components/ui/Button';
import { business } from '@/content/business';

const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';
const CONFIRM_TRIES = 6;
const CONFIRM_EVERY_MS = 3_000;

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: object) => { open(): void };
  }
}

let loading: Promise<void> | null = null;

/** Razorpay asks for its script to come from its own server, so it is not bundled. */
function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      loading = null;
      reject(new Error('script'));
    };
    document.head.append(script);
  });
  return loading;
}

type Stage = 'ready' | 'opening' | 'confirming' | 'waiting';

/** The Pay button, and Razorpay's own window, where card and UPI details are typed. */
export function RazorpayPayment({
  token,
  total,
  testing,
}: {
  token: string;
  total: string;
  testing: boolean;
}) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>('ready');
  const [error, setError] = useState<string | null>(null);

  async function confirm(response: RazorpayResponse) {
    setStage('confirming');
    const payment = {
      paymentId: response.razorpay_payment_id,
      signature: response.razorpay_signature,
    };
    for (let attempt = 0; attempt < CONFIRM_TRIES; attempt += 1) {
      if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, CONFIRM_EVERY_MS));
      const { paid } = await confirmPayment(token, payment).catch(() => ({ paid: false }));
      if (paid) {
        router.refresh();
        return;
      }
    }
    // Never back to the Pay button: the money may well have moved.
    setStage('waiting');
  }

  async function pay() {
    setError(null);
    setStage('opening');
    try {
      const [result] = await Promise.all([startPayment(token), loadRazorpay()]);
      if ('settled' in result) {
        router.refresh();
        return;
      }
      if ('error' in result) {
        setError(result.error);
        setStage('ready');
        return;
      }

      const { details } = result;
      let finished = false;
      new window.Razorpay!({
        key: details.key,
        order_id: details.orderId,
        amount: details.amount,
        currency: 'INR',
        name: business.name,
        description: `Order ${details.number}`,
        prefill: details.prefill,
        theme: { color: '#4a0d2b' },
        timeout: details.timeout,
        handler: (response: RazorpayResponse) => {
          finished = true;
          void confirm(response);
        },
        modal: {
          confirm_close: true,
          ondismiss: () => {
            if (finished) return;
            setStage('ready');
            // Shows a failed try, or a payment that went through as it closed.
            router.refresh();
          },
        },
      }).open();
    } catch {
      setError('The payment window did not open. Nothing was charged. Reload the page and try again.');
      setStage('ready');
    }
  }

  if (stage === 'confirming' || stage === 'waiting') {
    return (
      <p role="status" className="mt-6 bg-tint px-5 py-4 text-text">
        {stage === 'confirming'
          ? 'Confirming your payment. Please keep this page open.'
          : `Your bank is taking longer than usual. Please don’t pay again. We will email you once it goes through, or call us on ${business.phone}.`}
      </p>
    );
  }

  return (
    <div className="mt-6">
      <Button size="lg" onClick={pay} disabled={stage === 'opening'}>
        {stage === 'opening' ? 'Opening…' : `Pay ${total}`}
      </Button>
      <p className="mt-3 text-sm text-muted">
        {testing
          ? 'This opens Razorpay in test mode. Use its test card or UPI details, never your own.'
          : 'This opens Razorpay, where you can pay by UPI, card, net banking or wallet.'}
      </p>
      <p role="alert" className="mt-3 text-sm text-red-800">
        {error}
      </p>
    </div>
  );
}
