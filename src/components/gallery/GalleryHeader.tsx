'use client';

import { useSiteLocale } from '@/hooks/useSiteLocale';

const TITLE = { ko: 'Flashback', en: 'Flashback', jp: 'フラッシュバック' } as const;

const GalleryHeader = () => {
  const { locale } = useSiteLocale();
  return (
    <section className="flex flex-col mb-16 items-center justify-center">
      <h1 className="inline-block text-2xl sm:text-4xl font-semibold text-primary">{TITLE[locale]}</h1>
    </section>
  );
};

export default GalleryHeader;
