import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  transpilePackages: ['next-mdx-remote'],

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'tohdpgpcclierhllsmum.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/image-bucket/**', // '/files/**' 패턴으로 시작하는 모든 경로 허용
      },
    ],
  },

  async headers() {
    return [
      {
        // Nothing should frame the site: blocks clickjacking of the admin UI.
        // /api/badge sets its own, stricter CSP; a rule here would replace it.
        source: '/((?!api/badge).*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
        ],
      },
    ];
  },

  async redirects() {
    return [
      // Root now serves the blog landing — preserve old /blog backlinks.
      { source: '/blog', destination: '/', permanent: true },
    ];
  },
};

export default nextConfig;
