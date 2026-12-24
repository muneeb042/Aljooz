import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { articles, getArticle, getOtherArticles } from '@/content/journal';
import { articleImage, articleProducts } from '@/lib/journal';
import { Container } from '@/components/ui/Container';
import { GoldRule } from '@/components/brand/GoldRule';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ArticleCard } from '@/components/journal/ArticleCard';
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
    // No `image`: the sibling opengraph-image.tsx draws the card. The borrowed
    // photograph is portrait, and a social platform would crop it badly.
  });
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const image = articleImage(article);
  const products = articleProducts(article);
  const others = getOtherArticles(article.slug);

  return (
    <article>
      <JsonLd
        data={[
          articleSchema(article),
          breadcrumbSchema([
            { name: 'Journal', path: '/journal' },
            { name: article.title, path: `/journal/${article.slug}` },
          ]),
        ]}
      />

      <Container size="narrow" className="py-10 sm:py-14">
        <nav aria-label="Breadcrumb">
          <Link
            href="/journal"
            className="text-xs uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
          >
            ← Journal
          </Link>
        </nav>

        <header className="mt-8">
          <p className="text-[0.7rem] uppercase tracking-[0.22em] text-gold-ink">{article.category}</p>
          <h1 className="mt-4 font-display text-4xl leading-[1.12] text-ink sm:text-5xl">
            {article.title}
          </h1>
          <p className="mt-6 text-[1.05rem] leading-[1.7] text-muted">{article.description}</p>
          <p className="mt-6 text-xs text-muted">
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            <span aria-hidden="true"> · </span>
            {article.readingMinutes} min read
          </p>
        </header>
      </Container>

      <Container className="pb-4">
        <div className="relative aspect-16/9 overflow-hidden bg-paper-deep">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            sizes="(min-width: 1280px) 1200px, 100vw"
            placeholder="blur"
            blurDataURL={image.blurDataURL}
            className="object-cover object-center"
          />
        </div>
        <p className="mt-3 text-xs text-muted">{image.alt}</p>
      </Container>

      <Container size="narrow" className="py-12 sm:py-16">
        <div className="space-y-10">
          {article.blocks.map((block, index) => (
            <section key={block.heading ?? `block-${index}`}>
              {block.heading ? (
                <h2 className="mb-4 font-display text-2xl text-ink sm:text-[1.75rem]">
                  {block.heading}
                </h2>
              ) : null}

              <div className="space-y-5 text-[1.05rem] leading-[1.8] text-muted">
                {block.paragraphs?.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {block.list ? (
                  <ul className="space-y-3 pt-1">
                    {block.list.map((item) => (
                      <li key={item} className="flex gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-3 h-1 w-1 shrink-0 rounded-full bg-gold"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          ))}
        </div>

        <GoldRule className="my-14" />

        {products.length > 0 ? (
          <section aria-labelledby="article-products">
            <h2 id="article-products" className="font-display text-2xl text-ink">
              What this is about
            </h2>
            <ProductGrid products={products} columns={3} className="mt-7" />
          </section>
        ) : null}
      </Container>

      {others.length > 0 ? (
        <Container className="pb-20 sm:pb-24">
          <h2 className="font-display text-2xl text-ink sm:text-3xl">Keep reading</h2>
          <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((other) => (
              <ArticleCard key={other.slug} article={other} image={articleImage(other)} />
            ))}
          </div>
        </Container>
      ) : null}
    </article>
  );
}
