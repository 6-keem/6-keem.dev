'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import type { PostSummary } from '@/config/types';
import OptimizedImage from '@/components/common/OptimizedImage';
import ScrollTopLink from '@/components/common/ScrollTopLink';
import { useNavigateAndScrollTop } from '@/lib/smooth-navigate';

const AUTO_INTERVAL_MS = 10_000;

export default function HeroSlider({ posts }: { posts: PostSummary[] }) {
  const navigate = useNavigateAndScrollTop();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  // Hovered or holding focus: the slide stays put.
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  const go = useCallback(
    (dir: 'next' | 'prev') => {
      setDirection(dir);
      setIndex((i) => (dir === 'next' ? (i + 1) % posts.length : (i - 1 + posts.length) % posts.length));
    },
    [posts.length]
  );

  useEffect(() => {
    if (posts.length <= 1 || paused || reduceMotion) return;
    const t = setInterval(() => go('next'), AUTO_INTERVAL_MS);
    return () => clearInterval(t);
  }, [go, index, posts.length, paused, reduceMotion]);

  if (!posts.length) return null;

  const current = posts[index];
  const slideClass = direction === 'next' ? 'motion-safe:slide-in-from-right-8' : 'motion-safe:slide-in-from-left-8';

  return (
    <section
      className="mx-auto mt-12 w-full max-w-[840px] overflow-x-clip px-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
    >
      <ScrollTopLink href={`/blog/${current.category}/${current.date.toString()}`} className="group/hero block">
        {/* One column: chip, image, title, buttons. Two columns: the image spans every row on the right. */}
        <div className="grid grid-cols-1 min-[704px]:grid-cols-2 min-[704px]:grid-rows-[auto_1fr_auto] min-[704px]:gap-x-16">
          <div key={`chip-${index}`} className={`mb-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-1000 ${slideClass}`}>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigate(`/blog/${current.category}`);
              }}
              className="inline-block text-sm font-semibold text-brand bg-brand-soft rounded-md px-2.5 py-1 transition-transform duration-200 hover:scale-110"
            >
              {current.category}
            </button>
          </div>
          <div
            key={`img-${index}`}
            className={`mb-5 min-[704px]:mb-0 min-[704px]:col-start-2 min-[704px]:row-start-1 min-[704px]:row-span-3 relative w-full h-[303px] rounded-2xl overflow-hidden bg-muted motion-safe:animate-in motion-safe:fade-in motion-safe:duration-1000 ${slideClass}`}
          >
            {current.thumbnail && (
              <OptimizedImage
                src={current.thumbnail}
                alt={current.title}
                fill
                sizes="(min-width: 704px) 368px, calc(100vw - 40px)"
                preload={index === 0}
                fetchPriority={index === 0 ? 'high' : undefined}
                className="w-full h-full object-cover transition-transform duration-300 group-hover/hero:scale-[1.12]"
              />
            )}
          </div>
          <div key={`text-${index}`} className={`min-[704px]:col-start-1 min-[704px]:row-start-2 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-1000 ${slideClass}`}>
            <h1 className="text-5xl font-extrabold text-foreground leading-none mb-5 line-clamp-2 transition-colors duration-200 group-hover/hero:text-title-hover">
              {current.title}
            </h1>
            {current.description && (
              <p className="text-lg text-muted-foreground leading-[29px] line-clamp-2">{current.description}</p>
            )}
          </div>
          <div className="min-[704px]:col-start-1 min-[704px]:row-start-3 flex gap-3 pt-8">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                go('prev');
              }}
              aria-label="이전"
              className="w-12 h-12 rounded-full bg-secondary text-muted-foreground flex items-center justify-center transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-700"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                go('next');
              }}
              aria-label="다음"
              className="w-12 h-12 rounded-full bg-secondary text-muted-foreground flex items-center justify-center transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-700"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
      </ScrollTopLink>
    </section>
  );
}
