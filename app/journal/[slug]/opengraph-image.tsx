import { ImageResponse } from 'next/og';

import { articles, getArticle } from '@/content/journal';
import { business } from '@/content/business';
import { socialCrop } from '@/lib/seo/social-crop';
import OpengraphImage, { size, contentType } from '@/app/opengraph-image';

export { size, contentType };

export const alt = 'The article title beside a photograph, on an AL-JOOZ guide card';

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

/**
 * The card a shared article unfurls into.
 *
 * Same split composition as the product card, for the same reason: articles
 * have no photography of their own and borrow a frame from the product shoot,
 * which is portrait. See `content/journal/types.ts`.
 */
export default async function ArticleOpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  const photo = article ? await socialCrop(article.imageFrom, article.imageIndex ?? 0) : null;

  if (!article || !photo) return OpengraphImage();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#4A0D2B',
          color: '#FFFFFF',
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
              fontSize: 26,
              color: '#FFB3C6',
            }}
          >
            {business.name} guides
          </div>

          <div
            style={{
              display: 'flex',
              marginTop: 28,
              fontSize: 46,
              lineHeight: 1.16,
              fontWeight: 600,
            }}
          >
            {article.title}
          </div>

          <div
            style={{
              display: 'flex',
              marginTop: 26,
              width: 96,
              height: 1,
              backgroundColor: '#FFB3C6',
            }}
          />

        </div>

        { }
        <img src={photo} alt="" width={size.height} height={size.height} />
      </div>
    ),
    size,
  );
}
