'use client';

import { HeadingItem } from '@/config/types';
import { cn } from '@/lib/utils';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const HEADER_HEIGHT = 64;

/**
 * Sticky table of contents shown to the right of the article on wide screens.
 * A section (heading -> next heading) is "visible" when any part of it is inside
 * the viewport below the fixed header; every visible item is highlighted.
 */
export const SideToc = ({ toc }: { toc: HeadingItem[] }) => {
  const [visible, setVisible] = useState<boolean[]>([]);
  const [marker, setMarker] = useState<{ top: number; height: number } | null>(null);
  const rootRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const update = useCallback(() => {
    const article = rootRef.current?.closest('article');
    const articleBottom = article ? article.getBoundingClientRect().bottom : Infinity;
    const tops = toc.map((item) => {
      const el = document.getElementById(item.link.slice(1));
      return el ? el.getBoundingClientRect().top : null;
    });
    const pastEnd = articleBottom <= HEADER_HEIGHT;
    const next = toc.map((_, i) => {
      if (pastEnd) return i === toc.length - 1;
      const start = tops[i];
      if (start === null) return false;
      const end = tops.slice(i + 1).find((t) => t !== null) ?? articleBottom;
      return start < window.innerHeight && end > HEADER_HEIGHT;
    });
    setVisible((prev) => (prev.length === next.length && prev.every((v, i) => v === next[i]) ? prev : next));
  }, [toc]);

  useEffect(() => {
    let frame = 0;
    const onChange = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    // Images and fonts shift the layout without any scroll event.
    const ro = new ResizeObserver(onChange);
    ro.observe(document.body);
    window.addEventListener('scroll', onChange, { passive: true });
    window.addEventListener('resize', onChange);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener('scroll', onChange);
      window.removeEventListener('resize', onChange);
    };
  }, [update]);

  useLayoutEffect(() => {
    const first = visible.indexOf(true);
    const last = visible.lastIndexOf(true);
    const a = itemRefs.current[first];
    const b = itemRefs.current[last];
    if (first === -1 || !a || !b) {
      setMarker(null);
      return;
    }
    setMarker({ top: a.offsetTop, height: b.offsetTop + b.offsetHeight - a.offsetTop });
  }, [visible]);

  if (toc.length === 0) return null;

  return (
    <nav
      ref={rootRef}
      aria-label="Table of contents"
      className="not-prose absolute top-0 left-full ml-8 hidden h-full w-52 xl:block"
    >
      <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
        <ul ref={listRef} className="relative border-l border-border">
          <span
            aria-hidden
            className={cn(
              'absolute -left-px top-0 w-0.5 bg-title-hover transition-[transform,height,opacity] duration-200 ease-in-out motion-reduce:transition-none',
              !marker && 'opacity-0',
            )}
            style={{ transform: `translateY(${marker?.top ?? 0}px)`, height: marker?.height ?? 0 }}
          />
          {toc.map((item, i) => (
            <li key={item.link}>
              <a
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                href={item.link}
                aria-current={visible[i] ? 'location' : undefined}
                onClick={(e) => {
                  const el = document.getElementById(item.link.slice(1));
                  if (!el) return;
                  e.preventDefault();
                  const targetY = el.getBoundingClientRect().top + window.scrollY;
                  const offset = targetY < window.scrollY ? 112 : 72;
                  window.scrollTo({ top: targetY - offset });
                  history.replaceState(null, '', item.link);
                }}
                style={{ paddingLeft: 16 + item.indent * 12 }}
                className={cn(
                  'block py-1 pr-2 text-sm transition-colors duration-200 motion-reduce:transition-none',
                  visible[i] ? 'text-title-hover' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};
