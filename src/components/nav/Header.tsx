'use client';

import { ProgressBar } from './ProgressBar';
import { NavbarContent } from './NavbarContent';
import { useScroll } from '../provider/ScrollProvider';
import { useToc } from '../provider/TocProvider';
import { lazy, Suspense } from 'react';

const TocContent = lazy(() => import('./HeaderToc'));

export enum RootPathType {
  'blog',
  'about',
  'gallery',
}

export const Header = () => {
  const { toc } = useToc();
  const { progress, navTopMargin, showNav } = useScroll();

  return (
    <>
      <ProgressBar progress={`${progress}`} />
      <nav
        className={`fixed top-0 pt-1H z-20 flex w-full flex-col justify-center bg-background print:hidden`}
        style={{ marginTop: navTopMargin }}
        onFocus={(e) => e.target.matches(':focus-visible') && showNav()}
      >
        <NavbarContent />
        {toc.length !== 0 && (
          // An empty box of the bar's size (it fades in) until its code has loaded.
          <Suspense
            fallback={
              <div className="w-full border-b border-foreground-50 opacity-0 xl:hidden" style={{ paddingTop: (-navTopMargin / 65) * 8 }}>
                <div className="h-[29px]" />
              </div>
            }
          >
            <TocContent toc={toc} navTopMargin={navTopMargin} />
          </Suspense>
        )}
      </nav>
    </>
  );
};
