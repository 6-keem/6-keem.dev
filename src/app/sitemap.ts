import type { MetadataRoute } from 'next';
import { baseDomain } from '@/config/const';
import { DATAS, type Locale } from '@/config/types';
import { getPostsIndex } from '@/lib/supabase-function';

export const revalidate = 3600;

// The route segment 'jp' is the language ja.
const HTML_LANG: Record<Locale, string> = { ko: 'ko', en: 'en', jp: 'ja' };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPostsIndex();
  const categories = [...new Set(posts.map((p) => p.category))];
  const locales = Object.keys(DATAS) as Locale[];
  const languages = Object.fromEntries(locales.map((l) => [HTML_LANG[l], `${baseDomain}/about/${l}`]));

  return [
    { url: baseDomain },
    ...categories.map((category) => ({ url: `${baseDomain}/blog/${encodeURIComponent(category)}` })),
    ...posts.map(({ category, slug }) => ({
      url: `${baseDomain}/blog/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`,
      lastModified: slug,
    })),
    ...locales.map((l) => ({ url: `${baseDomain}/about/${l}`, alternates: { languages } })),
    { url: `${baseDomain}/gallery` },
  ];
}
