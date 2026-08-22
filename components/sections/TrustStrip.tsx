import { Container } from '@/components/ui/Container';

/**
 * Only claims that the packaging states or the business demonstrably does.
 * No certifications, no lab reports, no awards.
 */
const CLAIMS = [
  {
    title: 'Product of Kashmir, India',
    body: 'Sourced at origin, from the valley’s own orchards and fields.',
  },
  {
    title: 'Hygienically Packed',
    body: 'Cleaned, sorted and sealed without polishing or artificial whitening.',
  },
  {
    title: 'Secure Packaging',
    body: 'Packed to arrive intact — glass double-wrapped, tins sealed.',
  },
  {
    title: 'Pan-India Delivery',
    body: 'Dispatched across India, tracked from our door to yours.',
  },
];

export function TrustStrip() {
  return (
    <section aria-label="Why buy from AL-JOOZ" className="border-b border-line">
      <Container className="py-12 sm:py-14">
        <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {CLAIMS.map((claim, index) => (
            <li
              key={claim.title}
              className={index > 0 ? 'lg:border-l lg:border-line lg:pl-8' : undefined}
            >
              <h3 className="font-display text-lg text-ink">{claim.title}</h3>
              <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">{claim.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
