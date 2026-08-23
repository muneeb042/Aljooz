'use client';

import { useEffect } from 'react';

import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { GoldRule } from '@/components/brand/GoldRule';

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
    <Container size="narrow" className="py-20 text-center sm:py-28">
      <p className="text-xs uppercase tracking-[0.2em] text-gold-ink">Something went wrong</p>

      <h1 className="mt-5 font-display text-4xl font-light text-ink sm:text-5xl">
        This page did not load
      </h1>

      <p className="mx-auto mt-5 max-w-md text-[0.95rem] leading-relaxed text-muted">
        The fault is at our end, not yours. Nothing in your basket has been lost — try
        again, and if it keeps happening, write to us and we will sort it out.
      </p>

      <GoldRule className="mx-auto my-10 w-24" />

      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={reset} size="lg">
          Try again
        </Button>
        <Button href="/" variant="secondary" size="lg">
          Back to the shop
        </Button>
      </div>

      {error.digest ? (
        <p className="mt-12 text-xs text-muted">
          Reference <code className="font-mono text-ink">{error.digest}</code> — quote this
          if you write to us.
        </p>
      ) : null}
    </Container>
  );
}
