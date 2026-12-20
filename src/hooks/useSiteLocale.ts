'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { DATAS, Locale } from '@/config/types';

const KEY = 'locale';
const EVENT = 'site-locale';
const isLocale = (v: string | null | undefined): v is Locale => !!v && Object.hasOwn(DATAS, v);

const subscribe = (onChange: () => void) => {
  window.addEventListener(EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
};
const readStored = () => {
  const v = localStorage.getItem(KEY);
  return isLocale(v) ? v : 'ko';
};

// The visitor's site language. On an About page the URL's locale wins;
// elsewhere it is the last choice, remembered in localStorage.
export function useSiteLocale() {
  const pathname = usePathname();
  const stored = useSyncExternalStore(subscribe, readStored, () => 'ko' as Locale);
  const fromPath = pathname.match(/^\/about\/(\w+)/)?.[1];
  const locale = isLocale(fromPath) ? fromPath : stored;

  const setLocale = useCallback((next: Locale) => {
    localStorage.setItem(KEY, next);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { locale, setLocale };
}
