import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { articles, getArticle } from '@/content/journal';
import { articleProducts } from '@/lib/journal';
import { PageBand } from '@/components/ui/PageBand';
import { toneFor } from '@/content/tones';
import { repo } from '@/lib/commerce/local';
import { Container } from '@/components/ui/Container';
import { ProductGrid } from '@/components/products/ProductGrid';
import { formatDate } from '@/lib/utils/format';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata } from '@/lib/seo/metadata';
import { articleSchema, breadcrumbSchema } from '@/lib/seo/schema';

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

// Every address is known at build time, so any other one is a real 404.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};

  return buildMetadata({
    title: article.title,
    description: article.description,
    path: `/journal/${article.slug}`,
    type: 'article',
    publishedTime: article.publishedAt,
    // No `image`: the sibling opengraph-image.tsx draws the card.
  });
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const products = articleProducts(article);

  return (
    <article>
      <JsonLd
        data={[
          articleSchema(article),
          breadcrumbSchema([
            { name: 'Guides', path: '/journal' },
            { name: article.title, path: `/journal/${article.slug}` },
          ]),
        ]}
      />

      <PageBand
        title={article.title}
        tone={toneFor(repo.getProduct(article.imageFrom)?.categoryId ?? '')}
        above={
          <nav aria-label="Breadcrumb" className="mb-5">
            <Link href="/journal" className="font-medium text-ink underline underline-offset-4">
              Guides
            </Link>
          </nav>
        }
        description={<time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>}
      />

      <Container className="grid gap-x-14 pb-16 pt-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] sm:pb-24">
        <div className="mt-8 max-w-[66ch] space-y-8 text-lg leading-relaxed text-text">
          {article.blocks.map((block, index) => (
            <section key={block.heading ?? `block-${index}`} className="space-y-3">
              {block.heading ? (
                <h2 className="font-display text-2xl text-ink">{block.heading}</h2>
              ) : null}
              {block.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {block.list ? (
                <ul className="list-disc space-y-1.5 pl-5 marker:text-accent">
                  {block.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        {products.length > 0 ? (
          <section aria-labelledby="article-products" className="mt-14 lg:mt-8">
            <h2 id="article-products" className="font-display text-2xl text-ink">
              In the shop
            </h2>
            <ProductGrid products={products} columns={2} className="mt-5" />
          </section>
        ) : null}
      </Container>
    </article>
  );
}
