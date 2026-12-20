'use client';

import { useSidebar } from '@/components/provider/SidebarProvider';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { ArrowLeft, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSession, signOut } from 'next-auth/react';
import { NAV_TEXT } from '@/config/nav-text';
import { useSiteLocale } from '@/hooks/useSiteLocale';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { y: 15, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.3,
    },
  },
};

export default function Sidebar() {
  const { open } = useSidebar();
  const currentPath = usePathname();
  const { data: session, status } = useSession();
  const { locale } = useSiteLocale();
  const t = NAV_TEXT[locale];
  const navItems = [
    { path: '/', label: t.blog },
    { path: '/gallery', label: t.gallery },
    { path: `/about/${locale}`, label: t.profile },
  ];

  return (
    <aside
      className={cn(
        'fixed top-14 bottom-0 left-0 z-30 w-48 pt-28 bg-background flex flex-col',
        'transition-transform duration-300 ease-in-out',
        open ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      <div className="p-4 flex-1">
        <motion.ul key={currentPath} variants={containerVariants} initial="hidden" animate="visible">
          {currentPath !== '/' && (currentPath === '/blog' || currentPath.startsWith('/blog/')) && (
            <motion.li variants={itemVariants}>
              <Link
                href={'/'}
                key={'/'}
                onClick={(e) => {
                  if (currentPath === '/') {
                    e.preventDefault();
                  }
                }}
                className="group flex h-full items-center px-4"
              >
                <ArrowLeft
                  className="w-4 h-4 text-foreground-400 transition-transform duration-300 group-hover:-translate-x-1.5"
                  strokeWidth={2}
                />
                <div
                  className={`
                      rounded-md py-2.5 px-3 transition-colors text-sm
                      ${'bg-transparent text-foreground-400'}
                    `}
                >
                  <span className="font-semibold">{t.home}</span>
                </div>
              </Link>
            </motion.li>
          )}
          {navItems.map((item) => (
            <motion.li variants={itemVariants} key={item.path}>
              <Link
                href={item.path}
                onClick={(e) => {
                  if (currentPath === item.path && item.path !== '/') {
                    e.preventDefault();
                  }
                }}
              >
                <div
                  className={`
                    rounded-md px-4 py-2.5 transition-colors text-sm
                    ${currentPath === item.path || (item.path.startsWith('/about') && currentPath.includes('about')) ? 'bg-secondary text-text-selected' : 'text-text-unselected hover:text-text-selected'}
                    ${
                      currentPath === item.path || (item.path.startsWith('/about') && currentPath.includes('about'))
                        ? 'dark:bg-secondary dark:text-text-selected'
                        : 'dark:text-text-unselected dark:hover:text-text-selected'
                    }
                `}
                >
                  <span className="font-semibold">{item.label}</span>
                </div>
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      </div>

      {/* Admin login lives at /auth and is not linked from the site. */}
      {status !== 'loading' && session?.user && (
        <div className="border-t border-border/60 p-4">
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/' })}
            className="group flex w-full items-center gap-2 rounded-md bg-muted/40 px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LogOut className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" strokeWidth={2} />
            <span>{t.logout}</span>
          </button>
        </div>
      )}
    </aside>
  );
}
