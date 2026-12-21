'use client';

import type { PostSummary } from '@/config/types';
import OptimizedImage from '@/components/common/OptimizedImage';
import ScrollTopLink from '@/components/common/ScrollTopLink';
import { useNavigateAndScrollTop } from '@/lib/smooth-navigate';

function ArticleItem({
  post,
}: {
  post: PostSummary;
}) {
  const navigate = useNavigateAndScrollTop();
  const href = `/blog/${post.category}/${post.date.toString()}`;

  return (
    <ScrollTopLink
      href={href}
      className="group flex flex-col gap-4 py-4 min-[604px]:grid min-[604px]:min-h-[193px] min-[604px]:grid-cols-[1fr_200px] min-[604px]:gap-6 min-[604px]:items-center"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {post.published === false && (
            <span className="inline-flex items-center text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wide">
              Draft
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              navigate(`/blog/${post.category}`);
            }}
            className="inline-block text-sm font-semibold text-brand bg-brand-soft rounded-md px-2.5 py-1 transition-transform duration-200 hover:scale-110"
          >
            {post.category}
          </button>
          <span className="text-sm font-medium text-muted-foreground bg-secondary rounded-md px-2.5 py-1">{post.date.toString()}</span>
        </div>
        <h3 className="text-xl leading-7 font-bold text-foreground break-keep wrap-anywhere mb-[7px] line-clamp-2 transition-colors duration-200 group-hover:text-title-hover">
          {post.title}
        </h3>
        {post.description && <p className="text-sm leading-[23px] text-muted-foreground line-clamp-2">{post.description}</p>}
      </div>
      <div className="order-first min-[604px]:order-last relative w-full aspect-[1.55/1] rounded-2xl overflow-hidden bg-secondary">
        {post.thumbnail && (
          <OptimizedImage
            src={post.thumbnail}
            alt={post.title}
            fill
            sizes="(min-width: 604px) 200px, calc(100vw - 40px)"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.12]"
          />
        )}
      </div>
    </ScrollTopLink>
  );
}

export default function ArticleList({
  posts,
  title = '전체 아티클',
}: {
  posts: PostSummary[];
  title?: string;
}) {
  return (
    <section>
      <h2 className="text-4xl font-extrabold text-foreground">{title}</h2>
      <div className="mt-4 min-[604px]:mt-0">
        {posts.map((post) => (
          <ArticleItem key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}
