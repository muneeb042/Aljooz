'use client';

import { useEffect } from 'react';

import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

/**
 * The 500 page.
 *
 * Says what happened, offers a retry that actually retries, and never quotes
 * `error.message` — a server error message is written for a developer and can
 * carry internals a visitor should not read. The digest is shown instead,
 * because it is the one string that lets support match this to a server log.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // No error service is wired up yet, so the console is the only sink.
    console.error(error);
  }, [error]);

  return (
    <Container size="narrow" className="py-16 text-center sm:py-24">
      <h1 className="font-display text-3xl text-ink sm:text-4xl">
        This page did not load
      </h1>

      <p className="mx-auto mt-3 max-w-md text-muted">
        The fault is ours, and your cart is safe. Try again, and contact us if it keeps happening.
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={reset} size="lg">
          Try again
        </Button>
        <Button href="/" variant="secondary" size="lg">
          Home page
        </Button>
      </div>

      {error.digest ? (
        <p className="mt-10 text-sm text-muted">
          Reference <code className="font-mono text-ink">{error.digest}</code>
        </p>
      ) : null}
    </Container>
  );
}
