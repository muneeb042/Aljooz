'use client';

import { useState } from 'react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

/**
 * Newsletter signup. No popup, no interstitial — it lives quietly at the foot
 * of the page. The footer leaves it out until NEWSLETTER_ENDPOINT is set, so it
 * never thanks anyone for joining a list that does not exist.
 */
export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.includes('@')) {
      setStatus('error');
      return;
    }
    setStatus('sending');
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      setStatus(response.ok ? 'done' : 'error');
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="border-b border-paper/12">
      <Container className="py-14">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl leading-tight text-paper sm:text-4xl">
              A little bit of Kashmir, in your inbox.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-paper/60">
              Harvest notes, recipes and the occasional word when something new comes down from
              the valley. No more than once a month.
            </p>
          </div>

          {status === 'done' ? (
            <p className="text-sm text-gold-light lg:justify-self-end" role="status">
              Thank you — you&apos;re on the list.
            </p>
          ) : (
            <form onSubmit={onSubmit} className="flex w-full max-w-md gap-3 lg:justify-self-end">
              <div className="flex-1">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  placeholder="Email address"
                  aria-invalid={status === 'error' || undefined}
                  aria-describedby={status === 'error' ? 'newsletter-error' : undefined}
                  className="h-12 w-full border border-paper/25 bg-transparent px-4 text-sm text-paper placeholder:text-paper/40 focus:border-gold focus:outline-none"
                />
                {status === 'error' ? (
                  <p id="newsletter-error" className="mt-2 text-xs text-gold-light">
                    Please enter a valid email address.
                  </p>
                ) : null}
              </div>
              <Button type="submit" variant="onDark" size="lg" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending' : 'Subscribe'}
              </Button>
            </form>
          )}
        </div>
      </Container>
    </div>
  );
}
