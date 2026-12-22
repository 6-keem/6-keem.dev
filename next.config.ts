import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  transpilePackages: ['next-mdx-remote'],

  images: {
    // Vercel Hobby allows 5,000 transformations a month (one per image, width,
    // quality and format). Five widths, one quality and WebP only keep ~235 photos
    // plus the post thumbnails at roughly 1,100 variants at most. Stored files get a
    // new path when replaced, so optimized copies can live for a year. 1920 is the
    // gallery viewer's width and is requested only when a photo is opened; post
    // images (about 85) add at most three widths each.
    imageSizes: [200, 400],
    deviceSizes: [640, 828, 1200, 1920],
    qualities: [75],
    formats: ['image/webp'],
    minimumCacheTTL: 31_536_000,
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
