import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // All product imagery is pre-generated as AVIF/WebP by scripts/prepare-images.mjs,
    // so the runtime optimizer only needs to pick a width from the static set.
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [320, 480, 768, 1024, 1440, 1920],
    imageSizes: [64, 96, 128, 256],
  },
  poweredByHeader: false,
  async redirects() {
    return [
      // One canonical hostname. Both aljooz.com and www.aljooz.com resolve to
      // this deployment, and left alone both would serve the whole catalogue —
      // the same 93 pages at two addresses. The apex wins because that is what
      // `NEXT_PUBLIC_SITE_URL`, every canonical tag and the sitemap already say.
      // Kept here rather than in Vercel's dashboard so it travels with the repo.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.aljooz.com' }],
        destination: 'https://aljooz.com/:path*',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/products/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
