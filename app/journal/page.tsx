import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { articles } from '@/content/journal';
import { articleImage } from '@/lib/journal';
import { repo } from '@/lib/commerce/local';
import { toneFor } from '@/content/tones';
import { cn } from '@/lib/utils/cn';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Guides',
  description: 'How to check saffron, choose walnuts and make kahwa.',
  path: '/journal',
});

export default function GuidesPage() {
  return (
    <>
      <Container className="pb-2 pt-10 sm:pt-14">
        <SectionHeading as="h1" title="Guides" />
      </Container>
      <ul className="grid lg:grid-cols-3">
        {articles.map((article) => {
          const image = articleImage(article);
          const tone = toneFor(repo.getProduct(article.imageFrom)?.categoryId ?? '');
          return (
            <li key={article.slug} className={cn('overflow-hidden', tone)}>
              <Link href={`/journal/${article.slug}`} className="group flex h-full flex-col px-5 pt-8 sm:px-8 sm:pt-10">
                <h2 className="poster max-w-[14ch] text-5xl text-ink decoration-3 underline-offset-4 group-hover:underline sm:text-6xl">
                  {article.title}
                </h2>
                <p className="mt-4 max-w-md text-lg font-medium text-ink">{article.description}</p>
                <span className="relative mt-auto block aspect-square w-full">
                  <Image
                    src={image.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    className="object-contain transition-transform duration-500 ease-out-soft group-hover:scale-104"
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
