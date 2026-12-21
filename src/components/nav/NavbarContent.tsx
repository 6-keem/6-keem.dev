import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { NAV_TEXT } from '@/config/nav-text';
import { useSiteLocale } from '@/hooks/useSiteLocale';
import { LanguageMenu } from './LanguageMenu';

export const NavbarContent = () => {
  const pathname = usePathname();
  const { locale } = useSiteLocale();
  const t = NAV_TEXT[locale];

  const navItems = [
    { path: '/', label: t.blog, active: pathname === '/' || pathname.startsWith('/blog') },
    { path: '/gallery', label: t.gallery, active: pathname.startsWith('/gallery') },
    { path: `/about/${locale}`, label: t.profile, active: pathname.startsWith('/about') },
  ];

  return (
    <div className="relative z-20 grid h-[64px] w-full grid-cols-[1fr_auto_1fr] items-center border-b border-border bg-background px-2 min-[22.5rem]:px-3 sm:flex sm:justify-between sm:px-5">
      <Link href="/" aria-label={t.home} title={t.home} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
        <Image src="/icon.svg" alt="" width={28} height={28} priority />
      </Link>
      <div className="contents sm:flex sm:items-center sm:gap-1">
        <ul className="flex items-center sm:gap-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                href={item.path}
                aria-current={item.active ? 'page' : undefined}
                className={cn(
                  'inline-flex h-10 items-center whitespace-nowrap rounded-full px-1.5 text-[13px] font-semibold transition-colors min-[22.5rem]:px-2 sm:h-9 sm:px-3.5 sm:text-sm',
                  item.active ? 'bg-secondary text-text-selected' : 'text-text-unselected hover:text-text-selected',
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <LanguageMenu />
      </div>
    </div>
  );
};
