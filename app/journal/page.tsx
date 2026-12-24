import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { articles } from '@/content/journal';
import { articleImage } from '@/lib/journal';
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
    <Container size="narrow" className="py-10 sm:py-14">
      <SectionHeading as="h1" title="Guides" />
      <ul className="divide-y divide-line border-y border-line">
        {articles.map((article) => {
          const image = articleImage(article);
          return (
            <li key={article.slug} className="flex items-center gap-5 py-5 sm:gap-7">
              <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-md bg-paper-deep">
                <Image src={image.src} alt="" fill sizes="96px" className="object-cover" />
              </div>
              <div>
                <h2 className="font-display text-xl leading-snug text-ink">
                  <Link
                    href={`/journal/${article.slug}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {article.title}
                  </Link>
                </h2>
                <p className="mt-1 text-muted">{article.description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
