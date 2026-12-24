import { Button } from '@/components/ui/Button';

/** Shown while payment keys are set but a payment cannot yet be verified. */
export function CheckoutClosed() {
  return (
    <div className="border border-line px-6 py-16 text-center">
      <h2 className="font-display text-2xl text-ink">Online ordering is not open yet</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
        Your cart is saved in this browser. To order now, contact us.
      </p>
      <Button href="/contact" size="lg" className="mt-7">
        Contact us
      </Button>
    </div>
  );
}
