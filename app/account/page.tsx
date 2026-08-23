import type { Metadata } from 'next';

import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { GoldRule } from '@/components/brand/GoldRule';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Account',
  description: 'AL-JOOZ does not have customer accounts yet. Every order is a guest checkout.',
  path: '/account',
  // Nothing to index until there is something here.
  noIndex: true,
});

/**
 * Accounts do not exist.
 *
 * The header and the mobile nav have carried an account link since the layout
 * was built, and it pointed at nothing — the one broken internal link on the
 * site. Rather than quietly deleting the affordance, this says plainly that
 * accounts are not built yet, which is how every other gap in this build is
 * handled. Delete this page and both links together if accounts are not coming.
 */
export default function AccountPage() {
  return (
    <Container size="narrow" className="py-20 text-center sm:py-28">
      <p className="text-xs uppercase tracking-[0.2em] text-gold-ink">Accounts</p>

      <h1 className="mt-5 font-display text-4xl font-light text-ink sm:text-5xl">
        There are no accounts yet
      </h1>

      <p className="mx-auto mt-5 max-w-md text-[0.95rem] leading-relaxed text-muted">
        AL-JOOZ sells as a guest checkout: you give us a delivery address at the till and
        nothing else. There is no password to remember and no profile held on file. If we
        build accounts later, this is where they will live.
      </p>

      <GoldRule className="mx-auto my-10 w-24" />

      <p className="mx-auto max-w-md text-[0.95rem] leading-relaxed text-muted">
        Need to ask about an order you have already placed? Write to us with the order
        reference from your confirmation and we will look it up by hand.
      </p>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Button href="/contact" size="lg">
          Contact us
        </Button>
        <Button href="/shop" variant="secondary" size="lg">
          Back to the shop
        </Button>
      </div>
    </Container>
  );
}
