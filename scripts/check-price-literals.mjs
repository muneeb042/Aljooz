/**
 * Guard: prices and sizes live in content/pricing.ts and nowhere else.
 *
 * Fails the build if a rupee amount or a numeric price literal appears in
 * app/, components/, lib/ or any other content file — which is how a hardcoded
 * price silently survives a real price-list update.
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCAN_DIRS = ['app', 'components', 'lib', 'content'];
const ALLOWED = new Set([path.join('content', 'pricing.ts')]);
const EXTENSIONS = /\.(ts|tsx|js|jsx|mjs)$/;

const RULES = [
  { name: 'rupee literal', re: /₹\s*\d/ },
  // A zero is never a price, so zero-initialisers pass.
  { name: 'price literal', re: /\b(price|compareAtPrice|subtotal|total)\s*:\s*\d*[1-9]\d*/ },
  { name: 'size literal', re: /\bsize\s*:\s*\{\s*value\s*:\s*\d*[1-9]\d*/ },
];

const LINE_COMMENT = /\/\/.*$/;
const BLOCK_COMMENT = /\/\*.*?\*\//g;

async function* walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (EXTENSIONS.test(entry.name)) yield full;
  }
}

const violations = [];

for (const dir of SCAN_DIRS) {
  for await (const file of walk(path.join(ROOT, dir))) {
    const rel = path.relative(ROOT, file);
    if (ALLOWED.has(rel)) continue;
    const source = await readFile(file, 'utf8');
    source.split(/\r?\n/).forEach((line, index) => {
      // Explicit opt-out for the rare legitimate case.
      if (line.includes('check:prices-ignore')) return;

      // Comments may illustrate formatting; only executable code is checked.
      const code = line.replace(BLOCK_COMMENT, '').replace(LINE_COMMENT, '').trim();
      if (code === '' || code.startsWith('*') || code.startsWith('/*')) return;

      for (const rule of RULES) {
        if (rule.re.test(code)) {
          violations.push(`${rel}:${index + 1}  ${rule.name}\n    ${code}`);
        }
      }
    });
  }
}

if (violations.length > 0) {
  console.error('Price/size literals found outside content/pricing.ts:\n');
  console.error(violations.join('\n'));
  console.error(`\n${violations.length} violation(s).`);
  process.exit(1);
}

console.log('✓ No price or size literals outside content/pricing.ts');
