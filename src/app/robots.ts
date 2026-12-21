import type { MetadataRoute } from 'next';
import { baseDomain } from '@/config/const';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/api/badge'],
      disallow: ['/admin', '/auth', '/write', '/editor', '/api/'],
    },
    sitemap: `${baseDomain}/sitemap.xml`,
  };
}
