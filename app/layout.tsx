import type { Metadata, Viewport } from 'next';
import { Anek_Latin, EB_Garamond } from 'next/font/google';
import './globals.css';

import { repo } from '@/lib/commerce/local';
import { CartProvider } from '@/lib/cart/context';
import { Header } from '@/components/layout/Header';
import { MobileNav } from '@/components/layout/MobileNav';
import { Footer } from '@/components/layout/Footer';
import { SkipLink } from '@/components/layout/SkipLink';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { CartAnnouncer } from '@/components/cart/CartAnnouncer';
import { JsonLd } from '@/components/seo/JsonLd';
import { organizationSchema, websiteSchema } from '@/lib/seo/schema';
import { IS_DEMO_STORE } from '@/lib/seo/site';
import { business, siteUrl } from '@/content/business';

const anek = Anek_Latin({
  subsets: ['latin'],
  variable: '--font-anek',
  display: 'swap',
});

const garamond = EB_Garamond({
  subsets: ['latin'],
  weight: '600',
  variable: '--font-garamond',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${business.name} | Dry fruits, saffron and honey from Kashmir`,
    template: `%s · ${business.name}`,
  },
  description:
    'Walnuts, almonds, saffron, honey, kahwa and spices from Kashmir, packed in Budgam and delivered across India.',
  // Every page builds its own robots directive through `buildMetadata`. This is
  // the backstop for anything that forgets to — while prices and contact
  // details are placeholders, nothing here belongs in a search index.
  robots: IS_DEMO_STORE ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  themeColor: '#15120F',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Read once on the server; the client bundle never imports the catalogue.
  const categories = repo.getCategories();
  // Everything passed to the provider is sent with every page, so it gets the
  // five fields a cart row needs and not the full catalogue.
  const cartProducts = repo.getProducts().map(({ id, slug, name, images, variants }) => ({
    id,
    slug,
    name,
    images: images.slice(0, 1).map((image) => ({ ...image, blurDataURL: '' })),
    variants,
  }));

  return (
    <html lang="en-IN" className={`${anek.variable} ${garamond.variable}`}>
      <body className="flex min-h-screen flex-col">
        {/* Who AL-JOOZ is and what this site is, on every page — the two nodes
            every other page's structured data references by @id. */}
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <CartProvider products={cartProducts}>
          <SkipLink />
          <AnnouncementBar />
          <Header categories={categories} />
          {/* `tabIndex={-1}` is what makes the skip link work. Without it the
              browser scrolls to #main but leaves focus on the link, so the
              next Tab goes back into the header the user just skipped. */}
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer categories={categories} />
          <MobileNav />
          <CartDrawer />
          <CartAnnouncer />
        </CartProvider>
      </body>
    </html>
  );
}
