const isProduction = process.env.NODE_ENV === 'production';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ...(isProduction
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]
    : []),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // Monorepo: transpile shared packages
  transpilePackages: ['@rental-platform/types'],

  images: {
    formats: ['image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },

  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },

  // Areas that are not finished yet. Temporary, so browsers pick the pages up once they are enabled.
  async redirects() {
    return [
      { source: '/rent/:path*', destination: '/contact', permanent: false },
      ...['/owner', '/partner', '/technician', '/applications', '/freelancer'].map((path) => ({
        source: `${path}/:path*`,
        destination: '/account/profile',
        permanent: false,
      })),
      { source: '/account', destination: '/account/profile', permanent: false },
    ];
  },

  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: process.env.NEXT_PUBLIC_API_URL
          ? `${process.env.NEXT_PUBLIC_API_URL}/:path*`
          : 'http://localhost:4000/api/v1/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
