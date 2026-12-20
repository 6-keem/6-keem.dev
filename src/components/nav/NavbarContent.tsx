import { PanelLeft, PanelLeftClose } from 'lucide-react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { NAV_TEXT } from '@/config/nav-text';
import { useSiteLocale } from '@/hooks/useSiteLocale';
import { useSidebar } from '../provider/SidebarProvider';
import { LanguageMenu } from './LanguageMenu';

const iconButton =
  'inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring';

export const NavbarContent = () => {
  const pathname = usePathname();
  const { open, toggle } = useSidebar();
  const { locale } = useSiteLocale();
  const t = NAV_TEXT[locale];

  const navItems = [
    { path: '/', label: t.blog, active: pathname === '/' || pathname.startsWith('/blog') },
    { path: '/gallery', label: t.gallery, active: pathname.startsWith('/gallery') },
    { path: `/about/${locale}`, label: t.profile, active: pathname.startsWith('/about') },
  ];

  const logo = (
    <Image
      src="/icon.svg"
      alt=""
      width={28}
      height={28}
      priority
      className="transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0"
    />
  );

  return (
    <div className="relative z-20 flex h-[64px] w-full items-center justify-between border-b border-border bg-background px-5">
      <div className="flex items-center gap-2">
        {/* Closed: the logo opens the sidebar (hover shows the panel icon). Open: the logo links home. */}
        {open ? (
          <Link href="/" aria-label={t.home} title={t.home} className="inline-flex h-10 w-10 items-center justify-center rounded-full">
            {logo}
          </Link>
        ) : (
          <button type="button" onClick={toggle} aria-label={t.openSidebar} title={t.openSidebar} className={cn(iconButton, 'group relative h-10 w-10')}>
            {logo}
            <PanelLeft
              className="absolute inset-0 m-auto size-5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              strokeWidth={2}
            />
          </button>
        )}
        {open && (
          // Sits at the sidebar's right edge (the sidebar is w-48, 192px).
          <button
            type="button"
            onClick={toggle}
            aria-label={t.closeSidebar}
            title={t.closeSidebar}
            className={cn(iconButton, 'absolute left-36 top-1/2 -translate-y-1/2')}
          >
            <PanelLeftClose className="size-5" strokeWidth={2} />
          </button>
        )}
        {/* The sidebar shows the same links, so they hide while it is open and on narrow screens. */}
        {!open && (
          <ul className="hidden items-center gap-1 sm:flex">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  href={item.path}
                  aria-current={item.active ? 'page' : undefined}
                  className={cn(
                    'inline-flex h-9 items-center rounded-full px-3.5 text-sm font-semibold transition-colors',
                    item.active ? 'bg-secondary text-text-selected' : 'text-text-unselected hover:text-text-selected',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex items-center gap-1">
        <LanguageMenu />
      </div>
    </div>
  );
};
