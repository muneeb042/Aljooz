import type { NextConfig } from 'next';

/**
 * What a page may load, and who may frame it. Next inlines its own bootstrap
 * scripts and React inlines styles, so both need 'unsafe-inline'; everything
 * else is this site only. The page an order is paid on also lets in Razorpay,
 * whose window is a script and a frame of its own. No other page does.
 */
function contentSecurityPolicy(paymentHost = ''): string {
  const allow = paymentHost && ` ${paymentHost}`;
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}${allow}`,
    `style-src 'self' 'unsafe-inline'${allow}`,
    `img-src 'self' data: blob:${allow}`,
    `font-src 'self'${allow}`,
    `connect-src 'self'${allow}`,
    `frame-src 'self'${allow}`,
    "object-src 'none'",
    "base-uri 'self'",
    `form-action 'self'${allow}`,
    "frame-ancestors 'none'",
  ].join('; ');
}

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy() },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The site alone, without the tests, whose packages a host may not install.
  typescript: { tsconfigPath: 'tsconfig.build.json' },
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
        source: '/checkout/order/:token',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy('https://*.razorpay.com'),
          },
        ],
      },
      {
        // Safe to cache for good: each file name carries a hash of its content.
        source: '/products/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
