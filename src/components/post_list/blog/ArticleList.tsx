'use client';

import type { Post } from '@/config/types';
import ScrollTopLink from '@/components/common/ScrollTopLink';
import { useNavigateAndScrollTop } from '@/lib/smooth-navigate';

function ArticleItem({
  post,
}: {
  post: Post;
}) {
  const navigate = useNavigateAndScrollTop();
  const href = `/blog/${post.category}/${post.date.toString()}`;

  return (
    <ScrollTopLink
      href={href}
      className="group flex flex-col gap-4 min-[580px]:grid min-[580px]:grid-cols-[1fr_200px] min-[580px]:gap-8 min-[580px]:items-center"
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
            className="inline-block text-sm font-semibold text-brand bg-brand-soft rounded-full px-2.5 py-1 transition-transform duration-200 hover:scale-110"
          >
            {post.category}
          </button>
          <span className="text-sm font-medium text-muted-foreground bg-secondary rounded-md px-2.5 py-1">{post.date.toString()}</span>
        </div>
        <h3 className="text-lg md:text-xl font-bold text-foreground leading-snug tracking-tight mb-2 line-clamp-2 transition-colors duration-200 group-hover:text-title-hover">
          {post.title}
        </h3>
        {post.description && <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{post.description}</p>}
      </div>
      <div className="order-first min-[580px]:order-last w-full aspect-[1.55/1] rounded-2xl overflow-hidden bg-secondary">
        {post.thumbnail && (
          <img
            src={post.thumbnail}
            alt={post.title}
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
  posts: Post[];
  title?: string;
}) {
  return (
    <section>
      <h2 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight mb-2">{title}</h2>
      <div className="mt-8 flex flex-col gap-6">
        {posts.map((post) => (
          <ArticleItem key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}
