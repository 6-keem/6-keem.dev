import { serialize } from 'next-mdx-remote/serialize';
import remarkA11yEmoji from '@fec/remark-a11y-emoji';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';

// The MDX options used to render post and project bodies. Shared with
// checkMdx so a body is validated with the parser that will render it.
export function getMdxOptions(darkTheme: unknown) {
  return {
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
            dark: darkTheme,
            light: 'github-light',
          },
        },
      ],
      // toc id를 추가하고 제목을 연결
      rehypeSlug,
    ],
  } as any;
}

// Compiles `source` without running it. Returns the parser message when it
// does not compile, or null when it does.
export async function checkMdx(source: string, darkTheme: unknown = 'github-dark-dimmed'): Promise<string | null> {
  try {
    await serialize(source, { mdxOptions: getMdxOptions(darkTheme) });
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}
