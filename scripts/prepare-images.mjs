/**
 * Build-time product image pipeline.
 *
 * Reads two committed folders and writes what the site serves:
 *
 *   assets/studio/<slug>/<n>.webp  AL-JOOZ's own packs, each cut out of its
 *                                  original photograph and left on a
 *                                  transparent ground. The pack is not recoloured.
 *   assets/stock/<slug>.jpg        Freely-licensed ingredient photographs for
 *                                  products with no pack photography. Each needs
 *                                  a row in content/image-credits.ts.
 *
 * `assets/originals` holds the photographs as they were before editing. Nothing
 * reads it; it is there so any edit can be redone or undone.
 *
 * Every file is written once, as WebP, under a name that carries a hash of its
 * content. Next.js resizes it and converts it to AVIF on request. The hash is
 * what lets photographs be cached for a year: a new photograph is a new name.
 *
 * Usage:
 *   node scripts/prepare-images.mjs              regenerate everything
 *   node scripts/prepare-images.mjs --if-missing skip when the manifest exists
 */
import { createHash } from 'node:crypto';
import { access, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STUDIO_DIR = path.join(ROOT, 'assets', 'studio');
const STOCK_DIR = path.join(ROOT, 'assets', 'stock');
const OUT_DIR = path.join(ROOT, 'public', 'products');
const MANIFEST = path.join(ROOT, 'content', 'image-manifest.json');

const MAX_WIDTH = 1200;
/** Height of a social card, and so of the photo column inside it. */
const OG_SIZE = 630;
/** What the social cards set the cut-out packs on: --color-rose. */
const GROUND = '#ffb3c6';
const GRADE = { brightness: 1.04, saturation: 1.12 };

const isImage = (file) => /\.(jpe?g|png|webp)$/i.test(file);
const listImages = async (dir) => (await readdir(dir)).filter(isImage).sort();

/**
 * One square JPEG per photograph, for the social cards. JPEG because satori,
 * which draws the card, cannot decode WebP. A pack is fitted whole; an
 * ingredient photograph fills the square.
 */
async function writeSocialCrop(input, outDir, index, whole) {
  await input
    .clone()
    .resize({ width: OG_SIZE, height: OG_SIZE, fit: whole ? 'contain' : 'cover', background: GROUND })
    
    .flatten({ background: GROUND })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(outDir, `og-${index}.jpg`));
}

async function processProduct(slug, files, { stock }) {
  const outDir = path.join(OUT_DIR, slug);
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  const images = [];
  for (const [index, file] of files.entries()) {
    let input = sharp(file).rotate();
    // Ingredient photographs share one grade. Packs are never recoloured.
    if (stock && !(await input.metadata()).hasAlpha) input = input.modulate(GRADE);
    const { data, info } = await input
      .clone()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer({ resolveWithObject: true });

    const hash = createHash('sha256').update(data).digest('hex').slice(0, 8);
    const name = `${index}-${hash}.webp`;
    await writeFile(path.join(outDir, name), data);
    await writeSocialCrop(input, outDir, index, !stock);

    const blur = await input.clone().resize(16).webp({ quality: 40 }).toBuffer();
    images.push({
      src: `/products/${slug}/${name}`,
      width: info.width,
      height: info.height,
      blurDataURL: `data:image/webp;base64,${blur.toString('base64')}`,
    });
  }
  return images;
}

async function main() {
  if (process.argv.includes('--if-missing')) {
    try {
      await access(MANIFEST);
      console.log('image-manifest.json present, skipping regeneration.');
      return;
    } catch {
      // fall through and build it
    }
  }

  const manifest = {};

  for (const slug of (await readdir(STUDIO_DIR)).sort()) {
    const dir = path.join(STUDIO_DIR, slug);
    const files = (await listImages(dir)).map((file) => path.join(dir, file));
    manifest[slug] = await processProduct(slug, files, { stock: false });
  }

  for (const file of await listImages(STOCK_DIR)) {
    const slug = file.replace(/\.[^.]+$/, '');
    if (manifest[slug]) {
      console.warn(`${slug}: pack photography exists, ignoring the stock file.`);
      continue;
    }
    manifest[slug] = await processProduct(slug, [path.join(STOCK_DIR, file)], { stock: true });
  }

  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  const count = Object.values(manifest).flat().length;
  console.log(`${Object.keys(manifest).length} products, ${count} photographs.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
