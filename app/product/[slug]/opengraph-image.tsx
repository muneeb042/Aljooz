import { ImageResponse } from 'next/og';

import { repo } from '@/lib/commerce/local';
import { business } from '@/content/business';
import { socialCrop } from '@/lib/seo/social-crop';
import OpengraphImage, { size, contentType } from '@/app/opengraph-image';

export { size, contentType };

export const alt = 'The product name beside its pack photograph, on an AL-JOOZ card';

/** All eighteen cards are drawn at build time, alongside the pages. */
export function generateStaticParams() {
  return repo.getProducts().map((product) => ({ slug: product.slug }));
}

/**
 * The card a shared product link unfurls into.
 *
 * A split composition, for the same reason the homepage hero is one: every
 * source photograph is portrait and about 1024px wide, and a 1.91:1 crop of
 * one cuts through the middle of the pack label. Type sits on an ink panel and
 * the photograph keeps its own square column beside it.
 *
 * Typeset in the runtime's built-in Geist — see the note on the site-wide card
 * for why the brand's Cormorant is not used here.
 */
export default async function ProductOpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = repo.getProduct(slug);
  const photo = product ? await socialCrop(slug) : null;

  // No product, or no real photography: the brand card is the honest answer.
  if (!product || !photo) return OpengraphImage();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#12100E',
          color: '#F7F4EE',
          fontFamily: 'Geist, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: size.width - size.height,
            padding: '0 62px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 20,
              letterSpacing: 7,
              textTransform: 'uppercase',
              color: '#C08A2E',
            }}
          >
            {business.name}
          </div>

          <div
            style={{
              display: 'flex',
              marginTop: 30,
              fontSize: 56,
              lineHeight: 1.12,
              fontWeight: 600,
              color: '#F7F4EE',
            }}
          >
            {product.name}
          </div>

          <div
            style={{
              display: 'flex',
              marginTop: 28,
              width: 96,
              height: 1,
              backgroundColor: 'rgba(192,138,46,0.75)',
            }}
          />

          <div
            style={{
              display: 'flex',
              marginTop: 28,
              fontSize: 25,
              lineHeight: 1.4,
              color: 'rgba(247,244,238,0.72)',
            }}
          >
            {product.subtitle}
          </div>

          <div
            style={{
              display: 'flex',
              marginTop: 40,
              fontSize: 18,
              letterSpacing: 3,
              textTransform: 'uppercase',
              color: 'rgba(247,244,238,0.5)',
            }}
          >
            Product of Kashmir, India
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element -- satori renders
            plain <img>; next/image has no meaning inside an ImageResponse. */}
        <img src={photo} alt="" width={size.height} height={size.height} />
      </div>
    ),
    size,
  );
}
