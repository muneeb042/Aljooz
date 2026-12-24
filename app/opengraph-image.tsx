import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';

import { business } from '@/content/business';

export const alt = `${business.name}, foods and oils from Kashmir`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * The site-wide social card, and the Organization logo in structured data: the
 * home page's picture of the packs under the name.
 *
 * Set in the runtime's built-in Geist, because ImageResponse only embeds fonts
 * handed to it as a file and none of ours is on disk.
 */
export default async function OpengraphImage() {
  // Satori cannot decode WebP, so the picture is converted here at build time.
  const source = await readFile(path.join(process.cwd(), 'public', 'hero', 'lineup.webp'));
  const packs = await sharp(source).resize({ width: 800 }).flatten({ background: '#FFB3C6' }).jpeg({ quality: 88 }).toBuffer();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#FFB3C6',
          color: '#4A0D2B',
          fontFamily: 'Geist, sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', width: 400, paddingLeft: 60 }}>
          <div style={{ display: 'flex', fontSize: 62, fontWeight: 600 }}>{business.name}</div>
          <div style={{ display: 'flex', marginTop: 16, fontSize: 30, lineHeight: 1.3 }}>
            Foods and oils from Kashmir
          </div>
        </div>
        { }
        <img
          src={`data:image/jpeg;base64,${packs.toString('base64')}`}
          alt=""
          width={800}
          height={500}
        />
      </div>
    ),
    size,
  );
}
