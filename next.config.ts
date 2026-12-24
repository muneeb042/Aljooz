import type { NextConfig } from 'next';

/**
 * What a page may load, and who may frame it. Next inlines its own bootstrap
 * scripts and React inlines styles, so both need 'unsafe-inline'; everything
 * else is this site only. Razorpay's checkout window will need its own hosts
 * added to script-src, frame-src and connect-src when it is built.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // scripts/prepare-images.mjs writes one large WebP per photograph. Every
    // width, and AVIF, is made from it on request.
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [320, 480, 768, 1024, 1440, 1920],
    imageSizes: [64, 96, 128, 256],
  },
  poweredByHeader: false,
  async redirects() {
    return [
      // One canonical hostname. Both aljooz.com and www.aljooz.com resolve to
      // this deployment, and left alone both would serve the whole catalogue —
      // every page at two addresses. The apex wins because that is what
      // `NEXT_PUBLIC_SITE_URL`, every canonical tag and the sitemap already say.
      // Kept here rather than in Vercel's dashboard so it travels with the repo.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.aljooz.com' }],
        destination: 'https://aljooz.com/:path*',
        permanent: true,
      },
      // Pages folded into others in December 2026.
      { source: '/kashmir', destination: '/about', permanent: true },
      { source: '/sourcing', destination: '/about', permanent: true },
      { source: '/account', destination: '/contact', permanent: true },
      { source: '/journal/from-orchard-to-table', destination: '/about', permanent: true },
      {
        source: '/journal/a-beginners-guide-to-kashmiri-saffron',
        destination: '/journal/reading-saffron-quality',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        // Safe to cache for good: each file name carries a hash of its content.
        source: '/products/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
