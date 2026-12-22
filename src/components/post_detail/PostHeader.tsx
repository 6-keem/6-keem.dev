'use client';

import { Post } from '@/config/types';
import Image from 'next/image';
import Link from 'next/link';
import CopyLinkButton from '@/components/common/CopyLinkButton';

interface Props {
  post: Post;
  url: string;
}

export const PostHeader = ({ post, url }: Props) => {
  return (
    <header className="my-14 text-center space-y-8">
      <div className="flex flex-wrap justify-center items-center gap-2">
        {post.published === false && (
          <span className="inline-flex items-center text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wide">
            Draft
          </span>
        )}
        <Link
          href={`/blog/${post.category}`}
          className="inline-block text-sm font-semibold no-underline text-brand bg-brand-soft dark:bg-[#1e2534] rounded-md px-2.5 py-1 transition-transform duration-200 hover:scale-110"
        >
          {post.category}
        </Link>
        <span className="text-sm font-medium text-muted-foreground bg-secondary rounded-md px-2.5 py-1">{post.date.toString()}</span>
        <CopyLinkButton
          variant="outline"
          icon="link"
          label="Copy link"
          size={14}
          url={url}
          className="h-7 w-7 border-0 shadow-none bg-secondary text-muted-foreground hover:bg-secondary/80"
        />
      </div>
      <h1 className="my-4 text-foreground font-medium text-5xl leading-[1.2]">{post.title}</h1>
      <div className="text-lg text-foreground">{post.description}</div>
      <div className="w-full py-4">
        <Image src={post.thumbnail} alt={post.title} width={1080} height={400} className="rounded-2xl object-cover" />
      </div>
    </header>
  );
};
