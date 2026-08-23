import Image from 'next/image';
import Link from 'next/link';
import type { ProductImage } from '@/lib/commerce/types';
import type { JournalArticle } from '@/content/journal';
import { formatDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

export function ArticleCard({
  article,
  image,
  priority = false,
  className,
}: {
  article: JournalArticle;
  image: ProductImage;
  priority?: boolean;
  className?: string;
}) {
  return (
    <article className={cn('group flex flex-col', className)}>
      <Link
        href={`/journal/${article.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-4/3 overflow-hidden bg-paper-deep"
      >
        <Image
          src={image.src}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1024px) 30vw, 90vw"
          // See the note in ProductCard: no blur placeholder in a grid.
          className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04] motion-reduce:transform-none"
        />
      </Link>

      <div className="flex flex-1 flex-col pt-5">
        <p className="text-[0.65rem] uppercase tracking-[0.18em] text-gold-ink">{article.category}</p>

        <h3 className="mt-2.5 font-display text-xl leading-snug text-ink sm:text-2xl">
          <Link href={`/journal/${article.slug}`} className="transition-colors hover:text-gold-ink">
            {article.title}
          </Link>
        </h3>

        <p className="mt-2.5 line-clamp-3 text-[0.9rem] leading-relaxed text-muted">
          {article.description}
        </p>

        <p className="mt-4 text-xs text-muted">
          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
          <span aria-hidden="true"> · </span>
          {article.readingMinutes} min read
        </p>
      </div>
    </article>
  );
}
