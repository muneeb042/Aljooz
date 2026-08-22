import { repo } from '@/lib/commerce/local';
import type { JournalArticle } from '@/content/journal';
import type { Product, ProductImage } from '@/lib/commerce/types';

/**
 * Articles have no photography of their own, so each borrows a frame from the
 * product shoot. Resolving it here keeps the image manifest the single source
 * of every picture on the site, alt text included.
 */
export function articleImage(article: JournalArticle): ProductImage {
  const product = repo.getProduct(article.imageFrom);
  if (!product) {
    throw new Error(`Journal article "${article.slug}" borrows a photograph from an unknown product "${article.imageFrom}"`);
  }
  const index = Math.min(article.imageIndex ?? 0, product.images.length - 1);
  return product.images[index];
}

export function articleProducts(article: JournalArticle): Product[] {
  return article.related
    .map((slug) => repo.getProduct(slug))
    .filter((product): product is Product => product !== undefined);
}
