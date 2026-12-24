import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { articles, getArticle } from '@/content/journal';
import { articleProducts } from '@/lib/journal';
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

      <Container size="narrow" className="py-8 sm:py-12">
        <nav aria-label="Breadcrumb">
          <Link href="/journal" className="text-sm text-muted hover:text-ink hover:underline">
            Guides
          </Link>
        </nav>

        <header className="mt-4">
          <h1 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-2 text-sm text-muted">
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
          </p>
        </header>

        <div className="mt-8 max-w-[66ch] space-y-8 text-lg leading-relaxed text-text">
          {article.blocks.map((block, index) => (
            <section key={block.heading ?? `block-${index}`} className="space-y-3">
              {block.heading ? (
                <h2 className="font-display text-xl text-ink">{block.heading}</h2>
              ) : null}
              {block.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {block.list ? (
                <ul className="list-disc space-y-1.5 pl-5 marker:text-gold">
                  {block.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        {products.length > 0 ? (
          <section aria-labelledby="article-products" className="mt-14">
            <h2 id="article-products" className="font-display text-2xl text-ink">
              In the shop
            </h2>
            <ProductGrid products={products} columns={3} className="mt-5" />
          </section>
        ) : null}
      </Container>
    </article>
  );
}
