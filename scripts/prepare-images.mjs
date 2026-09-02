/**
 * Build-time product image pipeline.
 *
 * Reads the read-only source folder (E:\Aljooz\Website), and for each product
 * emits responsive AVIF + WebP derivatives into public/products/<slug>/ plus a
 * tiny base64 blur placeholder. Writes content/image-manifest.json, which the
 * catalogue consumes.
 *
 * The source PNGs total ~112 MB and are never committed or served.
 *
 * Usage:
 *   node scripts/prepare-images.mjs              regenerate everything
 *   node scripts/prepare-images.mjs --if-missing skip when the manifest exists
 */
import { readdir, mkdir, writeFile, stat, rm, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SOURCE_DIR = process.env.ALJOOZ_SOURCE_DIR ?? path.resolve(ROOT, '..', 'Website');
/**
 * Freely-licensed ingredient photography for the products AL-JOOZ has not
 * photographed, one `<slug>.jpg` per product, already cropped to the 2:3
 * portrait the catalogue uses. Unlike SOURCE_DIR this folder is committed —
 * it is small, and the build has to be reproducible without it being fetched
 * from the internet again. Every file here needs a row in
 * `content/image-credits.ts`; `npm run verify` fails if one is missing.
 */
const STOCK_DIR = path.resolve(ROOT, 'assets', 'stock');
const OUT_DIR = path.join(ROOT, 'public', 'products');
const MANIFEST = path.join(ROOT, 'content', 'image-manifest.json');

const WIDTHS = [320, 480, 768, 1024, 1440];

/** Source folder name -> product slug. Folders absent from this map are skipped. */
const FOLDER_TO_SLUG = {
  'KASHMIRI WALNUT KERNALS': 'kashmiri-walnut-kernels',
  'KASHMIRI MAMRA BADAM': 'kashmiri-mamra-badam',
  'KASHMIRI SAFFRON': 'kashmiri-saffron',
  'BLACK FOREST HONEY 500 GRAM': 'black-forest-honey-500g',
  'KASHMIRI SHAHI KEHWA': 'kashmiri-shahi-kahwa',
  HING: 'hing-asafoetida',
  'MASALA TIKKI': 'masala-tikki',
  GULKAND: 'gulkand',
  'ALMOND OIL': 'almond-oil',
  'APRICOT OIL': 'apricot-oil',
  'WALNUT OIL': 'walnut-oil',
  'LAVENDER OIL': 'lavender-oil',
  'HIMALIYAN SHILAJIT': 'himalayan-shilajit',
  'KASHMIRI SAFFRON CREAM': 'kashmiri-saffron-cream',
  'SAFFRON FACE WASH': 'saffron-face-wash',
  'ROYAL SABAYA': 'royal-sabaya',
};

// ROSE WATER is deliberately absent: every file in that folder is a duplicate of
// the SAFFRON FACE WASH photography. Rose Water renders a typographic
// placeholder until real product photography exists.
//
// BLACK FOREST HONEY 1 KG is absent too, and for a different reason: AL-JOOZ
// withdrew that SKU on 2026-09-02 and sells the 500 g jar only. The source
// photography still exists; the product does not.

const EXCLUDED_FILES = new Set([
  // Generated image, not product photography.
  'KASHMIRI MAMRA BADAM/ChatGPT Image Jan 12, 2026, 09_34_07 PM.png',
]);

/** Front shots first, then side/detail, then back-of-pack. */
function viewRank(filename) {
  const name = filename.toLowerCase();
  if (name.includes('front') || name.includes(' fr')) return 0;
  if (name.includes('back') || name.includes(' b.') || name.includes('bac')) return 3;
  if (name.includes('side') || name.includes(' si') || name.includes('top')) return 1;
  return 2;
}

async function collectSources(folder) {
  const dir = path.join(SOURCE_DIR, folder);
  const entries = await readdir(dir);
  return entries
    .filter((f) => /\.(png|jpe?g)$/i.test(f))
    .filter((f) => !EXCLUDED_FILES.has(`${folder}/${f}`))
    .sort((a, b) => viewRank(a) - viewRank(b) || a.localeCompare(b))
    .map((f) => path.join(dir, f));
}

async function buildBlur(pipeline) {
  const buf = await pipeline.clone().resize(16).webp({ quality: 40 }).toBuffer();
  return `data:image/webp;base64,${buf.toString('base64')}`;
}

/** Height of a social card, and so of the photo column inside it. */
const OG_SIZE = 630;

/**
 * One square JPEG per product, for the social card at
 * app/product/[slug]/opengraph-image.tsx.
 *
 * JPEG rather than WebP because satori — what renders the card — decodes PNG
 * and JPEG reliably and WebP not at all. Square rather than 1200×630 because
 * the card puts the photograph in its own column beside the type: every source
 * shot is portrait, and letting a 1.91:1 crop loose on one cuts straight
 * through the pack label. Same reasoning as the split hero on the homepage.
 *
 * Written by convention to public/products/<slug>/og-<index>.jpg and not
 * recorded in the manifest — routes read it by path and fall back to the
 * site-wide card if it is missing. Every frame gets one, because the journal
 * borrows product photography by index and one article does not take the first.
 */
async function buildSocialCrop(pipeline, outDir, index) {
  await pipeline
    .clone()
    .resize({ width: OG_SIZE, height: OG_SIZE, fit: 'cover', position: 'centre' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(outDir, `og-${index}.jpg`));
}

async function processProduct(folder, slug) {
  const sources = await collectSources(folder);
  const outDir = path.join(OUT_DIR, slug);
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  const images = [];
  let bytes = 0;

  for (const [index, source] of sources.entries()) {
    const input = sharp(source, { failOn: 'none' }).rotate();
    const meta = await input.metadata();
    const widths = WIDTHS.filter((w) => w <= meta.width);
    if (widths.length === 0) widths.push(meta.width);
    const largest = Math.max(...widths);

    for (const width of widths) {
      const resized = input.clone().resize({ width, withoutEnlargement: true });
      const base = path.join(outDir, `${index}-${width}`);
      await resized.clone().avif({ quality: 55, effort: 4 }).toFile(`${base}.avif`);
      await resized.clone().webp({ quality: 72 }).toFile(`${base}.webp`);
      bytes += (await stat(`${base}.avif`)).size + (await stat(`${base}.webp`)).size;
    }

    await buildSocialCrop(input, outDir, index);

    images.push({
      src: `/products/${slug}/${index}-${largest}.webp`,
      srcAvif: `/products/${slug}/${index}-${largest}.avif`,
      widths,
      width: largest,
      height: Math.round((meta.height / meta.width) * largest),
      blurDataURL: await buildBlur(input),
    });
  }

  return { images, bytes };
}

/**
 * One stock photograph, run through exactly the same derivative ladder as a
 * pack shot so nothing downstream has to care where the image came from.
 *
 * The crop already happened when the file was staged, deliberately: a crop is
 * a judgement about what the photograph is of, and that belongs in a file a
 * human has looked at, not in a build step nobody watches.
 */
async function processStock(slug, file) {
  const outDir = path.join(OUT_DIR, slug);
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  const input = sharp(file, { failOn: 'none' }).rotate();
  const meta = await input.metadata();
  const widths = WIDTHS.filter((w) => w <= meta.width);
  if (widths.length === 0) widths.push(meta.width);
  const largest = Math.max(...widths);

  let bytes = 0;
  for (const width of widths) {
    const resized = input.clone().resize({ width, withoutEnlargement: true });
    const base = path.join(outDir, `0-${width}`);
    await resized.clone().avif({ quality: 55, effort: 4 }).toFile(`${base}.avif`);
    await resized.clone().webp({ quality: 72 }).toFile(`${base}.webp`);
    bytes += (await stat(`${base}.avif`)).size + (await stat(`${base}.webp`)).size;
  }

  await buildSocialCrop(input, outDir, 0);

  return {
    images: [
      {
        src: `/products/${slug}/0-${largest}.webp`,
        srcAvif: `/products/${slug}/0-${largest}.avif`,
        widths,
        width: largest,
        height: Math.round((meta.height / meta.width) * largest),
        blurDataURL: await buildBlur(input),
      },
    ],
    bytes,
  };
}

async function main() {
  if (process.argv.includes('--if-missing')) {
    try {
      await access(MANIFEST);
      console.log('image-manifest.json present — skipping regeneration.');
      return;
    } catch {
      // fall through and build it
    }
  }

  try {
    await access(SOURCE_DIR);
  } catch {
    console.error(
      `Source image folder not found: ${SOURCE_DIR}\n` +
        'Set ALJOOZ_SOURCE_DIR to the product asset folder, or commit a prebuilt content/image-manifest.json.',
    );
    process.exit(1);
  }

  const manifest = {};
  let total = 0;

  for (const [folder, slug] of Object.entries(FOLDER_TO_SLUG).sort((a, b) => a[1].localeCompare(b[1]))) {
    const { images, bytes } = await processProduct(folder, slug);
    manifest[slug] = images;
    total += bytes;
    console.log(`${slug.padEnd(28)} ${String(images.length).padStart(2)} images  ${(bytes / 1024 / 1024).toFixed(2)} MB`);
  }

  // Stock photography, second so a slug that gains real pack shots takes
  // precedence over the placeholder it used to run on.
  let stockFiles = [];
  try {
    stockFiles = (await readdir(STOCK_DIR)).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort();
  } catch {
    console.warn(`No stock folder at ${STOCK_DIR} — skipping.`);
  }

  for (const file of stockFiles) {
    const slug = file.replace(/\.[^.]+$/, '');
    if (manifest[slug]) {
      console.warn(`${slug}: real photography exists, ignoring the stock file.`);
      continue;
    }
    const { images, bytes } = await processStock(slug, path.join(STOCK_DIR, file));
    manifest[slug] = images;
    total += bytes;
    console.log(`${slug.padEnd(28)} ${String(images.length).padStart(2)} stock   ${(bytes / 1024 / 1024).toFixed(2)} MB`);
  }

  await mkdir(path.dirname(MANIFEST), { recursive: true });
  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  console.log(`\n${Object.keys(manifest).length} products, ${(total / 1024 / 1024).toFixed(2)} MB total.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
