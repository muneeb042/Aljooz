import { describe, it, expect } from 'vitest';
import { articles, getArticle, getOtherArticles, readingMinutes } from '@/content/journal';
import { faqGroups, faqEntries } from '@/content/faq';
import { repo } from '@/lib/commerce/local';

describe('journal', () => {
  it('carries five articles', () => {
    expect(articles).toHaveLength(5);
  });

  it('gives every article a unique slug', () => {
    const slugs = articles.map((article) => article.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('gives every article a photograph that actually exists', () => {
    for (const article of articles) {
      const product = repo.getProduct(article.imageFrom);
      expect(product, `${article.slug} borrows from ${article.imageFrom}`).toBeDefined();
      expect(product!.images[article.imageIndex ?? 0]).toBeDefined();
    }
  });

  it('gives every article a read time above zero', () => {
    for (const article of articles) {
      expect(article.readingMinutes).toBeGreaterThan(0);
    }
  });

  it('never reports a zero-minute read, however short the piece', () => {
    expect(readingMinutes([{ paragraphs: ['Three words here.'] }])).toBe(1);
    expect(readingMinutes([])).toBe(1);
  });

  it('scales the read time with the length of the article', () => {
    const short = readingMinutes([{ paragraphs: ['word '.repeat(200)] }]);
    const long = readingMinutes([{ paragraphs: ['word '.repeat(1200)] }]);
    expect(long).toBeGreaterThan(short);
  });

  it('gives every article a title, a description, a category and a date', () => {
    for (const article of articles) {
      expect(article.title.length).toBeGreaterThan(0);
      expect(article.description.length).toBeGreaterThan(0);
      expect(article.category.length).toBeGreaterThan(0);
      expect(Number.isNaN(Date.parse(article.publishedAt))).toBe(false);
    }
  });

  it('gives every article some body copy', () => {
    for (const article of articles) {
      const text = article.blocks.flatMap((block) => block.paragraphs ?? block.list ?? []);
      expect(text.length, article.slug).toBeGreaterThan(0);
    }
  });

  it('lists articles newest first', () => {
    const dates = articles.map((article) => article.publishedAt);
    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));
  });

  it('finds an article by slug, and nothing by a wrong one', () => {
    expect(getArticle('reading-saffron-quality')?.title).toContain('Saffron');
    expect(getArticle('nope')).toBeUndefined();
  });

  it('suggests other articles without repeating the one being read', () => {
    const others = getOtherArticles('from-orchard-to-table');
    expect(others).toHaveLength(3);
    expect(others.map((article) => article.slug)).not.toContain('from-orchard-to-table');
  });

  it('only ever links related products that exist', () => {
    for (const article of articles) {
      expect(article.related.length, article.slug).toBeGreaterThan(0);
      for (const slug of article.related) {
        expect(repo.getProduct(slug), `${article.slug} → ${slug}`).toBeDefined();
      }
    }
  });

  it('quotes no statistic it cannot support', () => {
    // Nothing in the journal may assert a figure: no percentages, no counts of
    // farmers or families, no "N times more" claims. Nobody supplied any.
    for (const article of articles) {
      const prose = article.blocks
        .flatMap((block) => [...(block.paragraphs ?? []), ...(block.list ?? [])])
        .join(' ');
      expect(prose, article.slug).not.toMatch(/\d+\s*%|\bpercent\b/i);
      expect(prose, article.slug).not.toMatch(/\b\d+\s*(times|x)\s+(more|higher|better)\b/i);
      expect(prose, article.slug).not.toMatch(/\b\d{3,}\b/);
    }
  });
});

describe('faq', () => {
  it('has at least eight entries across at least three groups', () => {
    expect(faqGroups.length).toBeGreaterThanOrEqual(3);
    expect(faqEntries.length).toBeGreaterThanOrEqual(8);
  });

  it('gives every group a unique id and a title', () => {
    const ids = faqGroups.map((group) => group.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const group of faqGroups) expect(group.title.length).toBeGreaterThan(0);
  });

  it('answers every question it asks', () => {
    for (const entry of faqEntries) {
      expect(entry.question.endsWith('?'), entry.question).toBe(true);
      expect(entry.answer.length, entry.question).toBeGreaterThan(0);
    }
  });

  it('asks no question twice', () => {
    const questions = faqEntries.map((entry) => entry.question);
    expect(new Set(questions).size).toBe(questions.length);
  });

  it('promises no delivery time or rate it cannot keep', () => {
    // Rates and schedules live on /shipping, so they change in one place. An
    // FAQ that names a number will be the copy nobody remembers to update.
    const prose = faqEntries.flatMap((entry) => entry.answer).join(' ');
    expect(prose).not.toMatch(/\d+\s*[-–]?\s*\d*\s*(business\s+)?days?\b/i);
    expect(prose).not.toMatch(/₹\s*\d/);
  });

  it('says plainly why the review sections are empty', () => {
    const prose = faqEntries.flatMap((entry) => entry.answer).join(' ');
    expect(prose).toMatch(/reviews we wrote ourselves/i);
  });
});
