import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Orders',
  description: 'For AL-JOOZ staff.',
  path: '/orders',
  noIndex: true,
  follow: false,
});

export const dynamic = 'force-dynamic';

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
  return (
    <Container size="narrow" className="py-8 sm:py-12">
      {children}
    </Container>
  );
}
