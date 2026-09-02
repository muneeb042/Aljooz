import type { MetadataRoute } from 'next';

import { repo } from '@/lib/commerce/local';
import { articles } from '@/content/journal';
import { absoluteUrl } from '@/lib/seo/site';

/**
 * The sitemap.
 *
 * Lists every page worth landing on and nothing else. The cart, the checkout,
 * the confirmation page and the search page are all per-visitor or thin, so
 * they are absent here and disallowed in `app/robots.ts` — the two files have
 * to agree, or Search Console reports the contradiction as an error.
 *
 * `lastModified` is the build time for everything except products and
 * articles, which carry a real date. Inventing per-page dates would be a lie
 * a crawler acts on.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPages: { path: string; priority: number; changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly' }[] = [
    { path: '/', priority: 1, changeFrequency: 'weekly' },
    { path: '/shop', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/kashmir', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/sourcing', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/journal', priority: 0.6, changeFrequency: 'weekly' },
    { path: '/contact', priority: 0.5, changeFrequency: 'monthly' },
    { path: '/faq', priority: 0.5, changeFrequency: 'monthly' },
    { path: '/shipping', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/returns', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/privacy', priority: 0.2, changeFrequency: 'yearly' },
    { path: '/terms', priority: 0.2, changeFrequency: 'yearly' },
    { path: '/credits', priority: 0.2, changeFrequency: 'yearly' },
  ];

  return [
    ...staticPages.map((page) => ({
      url: absoluteUrl(page.path),
      lastModified: now,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })),
    ...repo.getCategories().map((category) => ({
      url: absoluteUrl(`/shop/${category.slug}`),
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...repo.getProducts().map((product) => ({
      url: absoluteUrl(`/product/${product.slug}`),
      lastModified: new Date(product.createdAt),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...articles.map((article) => ({
      url: absoluteUrl(`/journal/${article.slug}`),
      lastModified: new Date(article.publishedAt),
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    })),
  ];
}
