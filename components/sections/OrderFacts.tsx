import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { business } from '@/content/business';
import { DELIVERY_CHARGE, MINIMUM_ORDER_VALUE } from '@/content/pricing';
import { formatINR } from '@/lib/utils/format';

const linkClass = 'text-accent underline underline-offset-4';

/** The four things a buyer asks before filling a cart. */
export function OrderFacts() {
  const facts = [
    { label: 'Minimum order', value: formatINR(MINIMUM_ORDER_VALUE) },
    { label: 'Delivery', value: `${formatINR(DELIVERY_CHARGE)}, anywhere in India` },
    { label: 'Packed at', value: `${business.address.line1}, ${business.address.line2}` },
    {
      label: 'Questions',
      value: (
        <Link href="/contact" className={linkClass}>
          Call or WhatsApp us
        </Link>
      ),
    },
  ];

  return (
    <section aria-label="Before you order" className="bg-paper py-12 sm:py-16">
      <Container size="wide">
        <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-muted">{fact.label}</dt>
              <dd className="font-display mt-0.5 text-2xl leading-tight text-ink">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
