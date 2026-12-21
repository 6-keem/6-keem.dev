'use client';

import { GITHUB_PATH } from '@/components/icons/github';
import { useScroll } from '@/components/provider/ScrollProvider';
import { useSession, signOut } from 'next-auth/react';
import { NAV_TEXT } from '@/config/nav-text';
import { useSiteLocale } from '@/hooks/useSiteLocale';
import { cn } from '@/lib/utils';

const LINKEDIN_URL = 'https://www.linkedin.com/in/6-keem/';

// Filled brand marks from Bootstrap Icons (lucide-react 1.x has no brand icons).
const LINKEDIN_PATH =
  'M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z';

const links = [
  { label: 'GitHub', href: 'https://github.com/6-keem', path: GITHUB_PATH },
  { label: 'LinkedIn', href: LINKEDIN_URL, path: LINKEDIN_PATH },
];

export const Footer = () => {
  const { footerTopMargin } = useScroll();
  const { data: session, status } = useSession();
  const { locale } = useSiteLocale();

  return (
    <footer
      className={cn(
        'z-20 w-full flex items-center justify-between gap-4 px-5 py-9 text-[13px] leading-5 print:hidden',
        'bg-[#f9fafb] text-[#8b95a1] dark:bg-[#111113] dark:text-[#71717a]'
      )}
      style={{ marginBottom: `${footerTopMargin}px` }}
    >
      <div>
        <strong className="block text-sm font-bold text-foreground">6-keem</strong>
        <span>© 2026 6-keem. All rights reserved.</span>
      </div>
      <div className="flex items-center gap-4">
        {/* Admin login lives at /auth and is not linked from the site. */}
        {status !== 'loading' && session?.user && (
          <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="text-[13px] font-semibold hover:text-foreground">
            {NAV_TEXT[locale].logout}
          </button>
        )}
        <nav className="flex gap-2.5" aria-label="Social links">
          {links.map(({ label, href, path }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              title={label}
              aria-label={label}
              className={cn(
                'inline-flex size-9 items-center justify-center rounded-full transition-colors motion-reduce:transition-none',
                'bg-[#b0b8c1] text-white hover:bg-[#8b95a1]',
                'dark:bg-[#3f3f46] dark:text-[#e4e4e7] dark:hover:bg-[#52525b]'
              )}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d={path} />
              </svg>
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
};
