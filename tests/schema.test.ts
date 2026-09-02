import { describe, it, expect } from 'vitest';

import {
  articleSchema,
  breadcrumbSchema,
  faqSchema,
  organizationSchema,
  productSchema,
  websiteSchema,
} from '@/lib/seo/schema';
import { absoluteUrl, IS_INDEXABLE } from '@/lib/seo/site';
import { repo } from '@/lib/commerce/local';
import { articles } from '@/content/journal';
import { faqEntries } from '@/content/faq';
import { business, IS_DEMO_BUSINESS_DETAILS } from '@/content/business';
import type { ReviewSummary } from '@/lib/commerce/types';

/** Every URL a crawler reads must be absolute; a relative one resolves against Google's host. */
function urlsIn(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') {
    if (value.startsWith('/') || value.startsWith('http')) found.push(value);
  } else if (Array.isArray(value)) {
    for (const entry of value) urlsIn(entry, found);
  } else if (value && typeof value === 'object') {
    for (const entry of Object.values(value)) urlsIn(entry, found);
  }
  return found;
}

function keysIn(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const entry of value) keysIn(entry, found);
  } else if (value && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      found.push(key);
      keysIn(entry, found);
    }
  }
  return found;
}

const products = repo.getProducts();
const walnuts = repo.getProduct('kashmiri-walnut-kernels')!;

describe('absoluteUrl', () => {
  it('turns a site-relative path into an absolute URL', () => {
    expect(absoluteUrl('/shop/saffron')).toMatch(/^https?:\/\/[^/]+\/shop\/saffron$/);
  });

  it('leaves an already-absolute URL alone', () => {
    expect(absoluteUrl('https://cdn.example/x.jpg')).toBe('https://cdn.example/x.jpg');
  });
});

describe('productSchema', () => {
  const schema = productSchema(walnuts, repo.getReviewSummary(walnuts.id));

  it('emits a Product', () => {
    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('Product');
    expect(schema.name).toBe(walnuts.name);
  });

  it('prices every variant as an Offer in INR', () => {
    const offers = schema.offers as Record<string, unknown>[];
    expect(Array.isArray(offers)).toBe(true);
    expect(offers).toHaveLength(walnuts.variants.length);

    for (const [index, offer] of offers.entries()) {
      expect(offer['@type']).toBe('Offer');
      expect(offer.priceCurrency).toBe('INR');
      expect(typeof offer.price).toBe('number');
      expect(offer.price).toBe(walnuts.variants[index].price);
      expect(offer.sku).toBe(walnuts.variants[index].sku);
      expect(String(offer.availability)).toMatch(/schema\.org\/(InStock|OutOfStock)$/);
    }
  });

  it('carries no aggregateRating while content/reviews.ts is empty', () => {
    expect(repo.getReviewSummary(walnuts.id)).toBeNull();
    for (const product of products) {
      const keys = keysIn(productSchema(product, repo.getReviewSummary(product.id)));
      expect(keys, product.slug).not.toContain('aggregateRating');
      expect(keys, product.slug).not.toContain('review');
      expect(keys, product.slug).not.toContain('reviewCount');
    }
  });

  it('starts rating the product the moment real reviews exist', () => {
    const summary: ReviewSummary = {
      average: 4.6,
      total: 12,
      distribution: { 1: 0, 2: 0, 3: 1, 4: 3, 5: 8 },
    };
    const rated = productSchema(walnuts, summary) as Record<string, Record<string, unknown>>;

    expect(rated.aggregateRating['@type']).toBe('AggregateRating');
    expect(rated.aggregateRating.ratingValue).toBe(4.6);
    expect(rated.aggregateRating.reviewCount).toBe(12);
  });

  it('publishes only absolute URLs', () => {
    for (const product of products) {
      for (const url of urlsIn(productSchema(product, null))) {
        expect(url, `${product.slug}: ${url}`).toMatch(/^https?:\/\//);
      }
    }
  });

  it('never puts an unverified claim into structured data', () => {
    // "Organic", "lab tested" and "non-GMO" are AL-JOOZ's own prose, not a
    // certification anyone has shown us. They stay in the page copy where the
    // brand wrote them and out of the rich result, where they would read as a
    // machine-verifiable fact. Only four site-level claims are permitted.
    const forbidden = /organic|lab[- ]tested|non[- ]gmo|certified|chemical[- ]free|100\s*%/i;
    for (const product of products) {
      const json = JSON.stringify(productSchema(product, null));
      expect(json, product.slug).not.toMatch(forbidden);
    }
  });
});

describe('organizationSchema', () => {
  const schema = organizationSchema();

  it('identifies AL-JOOZ', () => {
    expect(schema['@type']).toBe('Organization');
    expect(schema.name).toBe(business.name);
    expect(schema.url).toBe(absoluteUrl('/'));
  });

  it('publishes the contact details AL-JOOZ has confirmed', () => {
    expect(IS_DEMO_BUSINESS_DETAILS).toBe(false);
    const json = JSON.stringify(schema);
    expect(json).toContain(business.email);
    expect(json).toContain(business.phone);
    expect(keysIn(schema)).toContain('contactPoint');
    expect(schema.address).toMatchObject({
      postalCode: business.address.pincode,
      addressCountry: 'IN',
    });
  });

  it('lists only the social profiles that exist', () => {
    // `sameAs` is read by Google as a claim of identity. An empty string in it
    // resolves to the site's own root, quietly asserting AL-JOOZ is its own
    // Facebook page, so unconfirmed networks must not appear at all.
    expect(schema.sameAs).toEqual([business.social.instagram]);
  });
});

describe('websiteSchema', () => {
  it('describes the site and its search endpoint', () => {
    const schema = websiteSchema() as Record<string, Record<string, Record<string, unknown>>>;
    expect(schema['@type']).toBe('WebSite');
    expect(String(schema.potentialAction.target.urlTemplate)).toContain('/search?q=');
  });
});

describe('breadcrumbSchema', () => {
  it('numbers the trail from one and links each step absolutely', () => {
    const schema = breadcrumbSchema([
      { name: 'Shop', path: '/shop' },
      { name: 'Saffron', path: '/shop/saffron' },
    ]) as Record<string, unknown>;

    expect(schema['@type']).toBe('BreadcrumbList');
    const items = schema.itemListElement as Record<string, unknown>[];
    expect(items).toHaveLength(2);
    expect(items[0].position).toBe(1);
    expect(items[1].position).toBe(2);
    expect(items[1].name).toBe('Saffron');
    expect(items[1].item).toBe(absoluteUrl('/shop/saffron'));
  });
});

describe('articleSchema', () => {
  it('credits the brand rather than inventing a byline', () => {
    for (const article of articles) {
      const schema = articleSchema(article) as Record<string, Record<string, unknown>>;
      expect(schema['@type']).toBe('BlogPosting');
      expect(schema.headline).toBe(article.title);
      expect(schema.datePublished).toBe(article.publishedAt);
      expect(schema.author.name).toBe(business.name);
      expect(schema.author['@type']).toBe('Organization');
      expect(schema.mainEntityOfPage).toBe(absoluteUrl(`/journal/${article.slug}`));
    }
  });
});

describe('faqSchema', () => {
  it('turns every entry into a Question with an answer', () => {
    const schema = faqSchema(faqEntries) as Record<string, unknown>;
    expect(schema['@type']).toBe('FAQPage');

    const questions = schema.mainEntity as Record<string, Record<string, unknown>>[];
    expect(questions).toHaveLength(faqEntries.length);
    expect(questions[0]['@type']).toBe('Question');
    expect(questions[0].name).toBe(faqEntries[0].question);
    expect(questions[0].acceptedAnswer['@type']).toBe('Answer');
    expect(String(questions[0].acceptedAnswer.text)).toContain(faqEntries[0].answer[0]);
  });

  it('answers every question it asks', () => {
    const questions = (
      faqSchema(faqEntries) as { mainEntity: Record<string, Record<string, unknown>>[] }
    ).mainEntity;
    for (const question of questions) {
      expect(String(question.acceptedAnswer.text).length).toBeGreaterThan(0);
    }
  });
});

describe('search visibility', () => {
  it('stays closed to crawlers while the checkout cannot charge anyone', () => {
    expect(IS_INDEXABLE).toBe(false);
  });
});
