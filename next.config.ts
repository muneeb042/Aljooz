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
