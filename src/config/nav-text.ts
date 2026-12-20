import { Locale } from './types';

// Site UI copy (navigation and sidebar) in each language.
export const NAV_TEXT = {
  ko: {
    blog: '블로그',
    gallery: '갤러리',
    profile: '프로필',
    home: '홈',
    logout: '로그아웃',
    language: '언어',
    openSidebar: '사이드바 열기',
    closeSidebar: '사이드바 닫기',
  },
  jp: {
    blog: 'ブログ',
    gallery: 'ギャラリー',
    profile: 'プロフィール',
    home: 'ホーム',
    logout: 'ログアウト',
    language: '言語',
    openSidebar: 'サイドバーを開く',
    closeSidebar: 'サイドバーを閉じる',
  },
  en: {
    blog: 'Blog',
    gallery: 'Gallery',
    profile: 'Profile',
    home: 'Home',
    logout: 'Log out',
    language: 'Language',
    openSidebar: 'Open sidebar',
    closeSidebar: 'Close sidebar',
  },
} satisfies Record<Locale, Record<string, string>>;

// Language names in their own script, and the short code shown in the top bar.
export const LANGUAGES: { locale: Locale; name: string; code: string }[] = [
  { locale: 'ko', name: '한국어', code: 'KO' },
  { locale: 'jp', name: '日本語', code: 'JA' },
  { locale: 'en', name: 'English', code: 'EN' },
];
