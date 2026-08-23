import type { JsonLd as JsonLdValue } from '@/lib/seo/schema';

/**
 * Emit structured data into the document.
 *
 * `JSON.stringify` cannot produce `</script`, but it can produce a literal
 * `<` followed by `/script>` inside a string, which ends the block early. All
 * of this data is authored in-repo rather than user-supplied, so the escape is
 * belt-and-braces — and cheap enough to keep that way if a product description
 * ever comes from a CMS.
 */
export function JsonLd({ data }: { data: JsonLdValue | JsonLdValue[] }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');

  return (
    <script
      type="application/ld+json"
      // The content is serialised JSON, never markup.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
