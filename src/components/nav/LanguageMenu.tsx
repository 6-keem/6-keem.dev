'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Check, Globe } from 'lucide-react';
import * as M from '@/components/ui/dropdown-menu';
import { LANGUAGES, NAV_TEXT } from '@/config/nav-text';
import { useSiteLocale } from '@/hooks/useSiteLocale';
import { Locale } from '@/config/types';
import { guardNavigation } from '@/components/admin/edit-session';

// A quiet globe + language code button with a menu of language names.
// On an About page it also switches to that language's page.
export function LanguageMenu() {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale } = useSiteLocale();
  const current = LANGUAGES.find((l) => l.locale === locale)!;

  const pick = (next: Locale) => {
    if (!/^\/about\/\w+/.test(pathname)) return setLocale(next);
    // Another language's About page: edits pending here would be lost.
    guardNavigation(() => {
      setLocale(next);
      router.push(pathname.replace(/^\/about\/\w+/, `/about/${next}`));
    });
  };

  return (
    <M.DropdownMenu modal={false}>
      <M.DropdownMenuTrigger
        aria-label={`${NAV_TEXT[locale].language}: ${current.name}`}
        className="inline-flex h-10 items-center justify-self-end gap-1.5 rounded-full px-2 text-[13px] font-semibold sm:h-9 sm:px-2.5 sm:text-sm tracking-wide text-foreground/80 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring data-[state=open]:bg-accent print:hidden"
      >
        <Globe className="size-4 max-[22.5rem]:hidden" strokeWidth={2} />
        <span className="pt-px">{current.code}</span>
      </M.DropdownMenuTrigger>
      <M.DropdownMenuContent align="end" className="w-36">
        {LANGUAGES.map((l) => (
          <M.DropdownMenuItem key={l.locale} lang={l.code.toLowerCase()} onSelect={() => pick(l.locale)} className="justify-between">
            <span className={l.locale === locale ? 'font-semibold' : undefined}>{l.name}</span>
            {l.locale === locale && <Check className="text-foreground" />}
          </M.DropdownMenuItem>
        ))}
      </M.DropdownMenuContent>
    </M.DropdownMenu>
  );
}
