import { Post } from '@/config/types';
import type { MDXComponents } from 'mdx/types';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkA11yEmoji from '@fec/remark-a11y-emoji';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';
import { MDXComponent } from '../mdx';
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
        options={{
          mdxOptions: {
            remarkPlugins: [
              // 깃허브 Flavored 마크다운 지원 추가 (version downgrade)
              remarkGfm,
              // 이모티콘 접근성 향상
              remarkA11yEmoji,
              // mdx 1줄 개행 지원
              remarkBreaks,
            ],
            rehypePlugins: [
              // pretty code block
              [
                // @ts-ignore
                rehypePrettyCode,
                {
                  theme: {
                    dark: plasticTheme,
                    light: 'github-light',
                  },
                },
              ],
              // toc id를 추가하고 제목을 연결
              rehypeSlug,
            ],
          },
        }}
        components={components}
      />
    </div>
  );
};
