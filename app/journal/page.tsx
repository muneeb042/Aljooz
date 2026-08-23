import type { Metadata } from 'next';
import { articles } from '@/content/journal';
import { articleImage } from '@/lib/journal';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/editorial/PageHero';
import { ArticleCard } from '@/components/journal/ArticleCard';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Journal',
  description:
    'Notes on Kashmiri produce — what altitude does to a walnut, how to read saffron quality, and why kahwa is the first thing offered in a Kashmiri house.',
  path: '/journal',
});

export default function JournalPage() {
  return (
    <>
      <PageHero
        eyebrow="Journal"
        title="Notes from the valley"
        lede="What we know about the things we sell, written plainly. No sponsored studies, no invented figures, no farmer whose name we made up."
        image={articleImage(articles[0])}
      />

      <Container className="py-16 sm:py-20">
        <h2 className="sr-only">All articles</h2>
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard
              key={article.slug}
              article={article}
              image={articleImage(article)}
              // The hero above is this page's LCP element. A card that
              // preloads alongside it only competes for the same connection.
              priority={false}
            />
          ))}
        </div>
      </Container>
    </>
  );
}
