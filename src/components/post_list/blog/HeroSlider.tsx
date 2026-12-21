'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Post } from '@/config/types';
import ChevronIcon from './ChevronIcon';
import ScrollTopLink from '@/components/common/ScrollTopLink';
import { useNavigateAndScrollTop } from '@/lib/smooth-navigate';

const AUTO_INTERVAL_MS = 10_000;

export default function HeroSlider({ posts }: { posts: Post[] }) {
  const navigate = useNavigateAndScrollTop();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');

  const go = useCallback(
    (dir: 'next' | 'prev') => {
      setDirection(dir);
      setIndex((i) => (dir === 'next' ? (i + 1) % posts.length : (i - 1 + posts.length) % posts.length));
    },
    [posts.length]
  );

  useEffect(() => {
    if (posts.length <= 1) return;
    const t = setInterval(() => go('next'), AUTO_INTERVAL_MS);
    return () => clearInterval(t);
  }, [go, index, posts.length]);

  if (!posts.length) return null;

  const current = posts[index];
  const slideClass = direction === 'next' ? 'slide-in-from-right-8' : 'slide-in-from-left-8';

  return (
    <section className="mx-auto mt-12 w-full max-w-[1130px] overflow-x-clip px-4 md:px-12">
      <ScrollTopLink href={`/blog/${current.category}/${current.date.toString()}`} className="group/hero block">
        {/* One column: chip, image, title, buttons. Two columns: the image spans every row on the right. */}
        <div className="grid grid-cols-1 md:grid-cols-2 md:grid-rows-[auto_1fr_auto] md:gap-x-16 md:min-h-[260px]">
          <div key={`chip-${index}`} className={`mb-4 animate-in fade-in duration-1000 ${slideClass}`}>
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
            className={`mb-5 md:mb-0 md:col-start-2 md:row-start-1 md:row-span-3 md:self-stretch w-full aspect-[1.6/1] rounded-[20px] overflow-hidden bg-muted animate-in fade-in duration-1000 ${slideClass}`}
          >
            {current.thumbnail && (
              <img
                src={current.thumbnail}
                alt={current.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover/hero:scale-[1.12]"
              />
            )}
          </div>
          <div key={`text-${index}`} className={`md:col-start-1 md:row-start-2 animate-in fade-in duration-1000 ${slideClass}`}>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight md:leading-none mb-5 line-clamp-2 transition-colors duration-200 group-hover/hero:text-title-hover">
              {current.title}
            </h1>
            {current.description && (
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed line-clamp-2">{current.description}</p>
            )}
          </div>
          <div className="md:col-start-1 md:row-start-3 flex gap-3 pt-8">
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
              <ChevronIcon direction="left" size={16} />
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
              <ChevronIcon direction="right" size={16} />
            </button>
          </div>
        </div>
      </ScrollTopLink>
    </section>
  );
}
