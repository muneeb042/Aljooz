import { ImageResponse } from 'next/og';

import { business } from '@/content/business';

export const alt = `${business.name} — ${business.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * The site-wide social card, and the Organization logo in structured data.
 *
 * Drawn rather than photographed: every source photograph is portrait and
 * about 1024px wide, so none of them survives a 1200×630 crop with the pack
 * label intact — the same constraint that produced the split hero.
 *
 * Typeset in the runtime's built-in Geist rather than the brand's Cormorant.
 * `ImageResponse` embeds only fonts handed to it as a buffer, and the only one
 * on disk is Geist; fetching Cormorant from Google at build time would make
 * the card depend on the network and render differently offline. Spaced caps
 * inside the gold roundel carry the identity well enough without it — the
 * roundel is the strongest thing on the physical pack anyway.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#12100E',
          // A faint warm lift from the lower left, as on the pack photography.
          backgroundImage:
            'radial-gradient(900px 500px at 20% 110%, rgba(192,138,46,0.28), rgba(18,16,14,0) 70%)',
          color: '#F7F4EE',
          fontFamily: 'Geist, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 300,
            height: 300,
            borderRadius: 150,
            border: '3px solid #C08A2E',
            boxShadow: '0 0 0 12px rgba(18,16,14,1), 0 0 0 13px rgba(192,138,46,0.35)',
          }}
        >
          <div
            style={{
              display: 'flex',
              // Sized to sit inside the circle on one line: the usable chord
              // across a 300px roundel is far narrower than its width, and a
              // wrapped wordmark spills past the ring.
              fontSize: 42,
              fontWeight: 600,
              letterSpacing: 4,
              whiteSpace: 'nowrap',
              color: '#E3B75A',
            }}
          >
            AL-JOOZ
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            marginTop: 44,
            fontSize: 32,
            letterSpacing: 10,
            textTransform: 'uppercase',
            color: '#F7F4EE',
          }}
        >
          {business.tagline}
        </div>

        <div
          style={{
            display: 'flex',
            marginTop: 26,
            fontSize: 21,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: 'rgba(247,244,238,0.62)',
          }}
        >
          {business.roundel}
        </div>

        <div
          style={{
            display: 'flex',
            marginTop: 46,
            width: 120,
            height: 1,
            backgroundColor: 'rgba(192,138,46,0.7)',
          }}
        />

        <div
          style={{
            display: 'flex',
            marginTop: 34,
            fontSize: 22,
            color: 'rgba(247,244,238,0.75)',
          }}
        >
          {business.origin}
        </div>
      </div>
    ),
    size,
  );
}
