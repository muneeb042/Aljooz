import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * The square social crop a product's photography was cut to, as a data URI.
 *
 * `scripts/prepare-images.mjs` writes one JPEG per frame to
 * `public/products/<slug>/og-<index>.jpg`. Satori — what renders an
 * `ImageResponse` — decodes PNG and JPEG and not WebP, and it cannot fetch
 * from a server that is not running yet, so the card reads the file off disk
 * at build time and inlines it.
 *
 * Returns null when the file is absent: a product still on a placeholder, or a
 * checkout where the image pipeline has not run. Callers fall back to the
 * site-wide brand card, which is always correct if less specific.
 */
export async function socialCrop(slug: string, index = 0): Promise<string | null> {
  try {
    const file = path.join(process.cwd(), 'public', 'products', slug, `og-${index}.jpg`);
    return `data:image/jpeg;base64,${(await readFile(file)).toString('base64')}`;
  } catch {
    return null;
  }
}
