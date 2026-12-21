import { Post } from '@/config/types';
import type { MDXComponents } from 'mdx/types';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { MDXComponent } from '../mdx';
import { getMdxOptions } from '@/lib/mdx-options';
import plasticTheme from '@/../plastic-theme.json';

// Wide tables scroll inside their own box instead of stretching the page.
const components: MDXComponents = {
  ...MDXComponent,
  table: (props) => (
    <div className="my-[30px] overflow-x-auto">
      <table {...props} className="my-0" />
    </div>
  ),
};

interface Props {
  currentPost: Post;
}

export const PostBody = async ({ currentPost }: Props) => {
  return (
    <div className="w-full max-w-[750px] mx-auto text-[17px] leading-[1.8] text-foreground/82 [--tw-prose-bold:var(--foreground)] [--tw-prose-headings:var(--foreground)] [&>h2]:text-2xl [&>h3]:text-xl [&>h3]:leading-8 [&_img]:rounded-xl">
      {/* <hr className="mt-5 border-foreground-100" /> */}
      <MDXRemote
        source={currentPost.content}
        options={{ mdxOptions: getMdxOptions(plasticTheme) }}
        components={components}
      />
    </div>
  );
};
