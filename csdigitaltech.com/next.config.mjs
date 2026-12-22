/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: true,
  },

  images: {
    unoptimized: true,
  },

  // The /og link-preview route reads fonts and the logo from disk at request time.
  outputFileTracingIncludes: {
    '/og': ['./assets/fonts/**/*', './public/cornerstone-logo.png'],
  },

  async headers() {
    const securityHeaders = [
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      {
        key: 'Content-Security-Policy',
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://widgets.leadconnectorhq.com https://*.leadconnectorhq.com https://*.msgsndr.com https://www.googletagmanager.com https://www.google-analytics.com",
          "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
          "font-src 'self' data: https://cdnjs.cloudflare.com",
          "img-src 'self' data: blob: https:",
          "connect-src 'self' https: wss:",
          "frame-src https:",
          "media-src 'self' blob: https:",
          "frame-ancestors 'self'",
          "base-uri 'self'",
          "form-action 'self' https://*.leadconnectorhq.com https://*.msgsndr.com",
        ].join('; '),
      },
    ]

    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        source: '/uploads/careers/:path*',
        headers: [
          {
            key: 'Content-Disposition',
            value: 'inline',
          },
        ],
      },
    ]
  },

  async redirects() {
    // Redirects live in middleware so the responses include the security headers.
    return []
  },

  async rewrites() {
    return [
      {
        source: '/fullstack-development-company-florida',
        destination: '/fullstack-development-company-florida',
      },
    ]
  },
}

export default nextConfig