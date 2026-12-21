import GithubSlugger from 'github-slugger';
import { HeadingItem } from '@/config/types';

// Text of a heading as rendered: inline markdown and HTML tags removed.
const plainText = (md: string) =>
  md
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/(`+)(.*?)\1/g, '$2')
    .replace(/(\*\*|__|\*|~~)/g, '')
    .replace(/\\([\\`*_{}\[\]()#+\-.!~])/g, '$1')
    .trim();

// The h2 headings of a post, linked by the same ids rehype-slug gives them:
// github-slugger over every heading (a repeat gets -1, -2), code blocks skipped.
export const parseToc = (content: string): HeadingItem[] => {
  const slugger = new GithubSlugger();
  const items: HeadingItem[] = [];
  let fence: string | null = null;
  for (const line of content.split(/\r?\n/)) {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = null;
      continue;
    }
    if (fence) continue;
    const m = /^ {0,3}(#{1,6})[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/.exec(line);
    if (!m) continue;
    const text = plainText(m[2]);
    const id = slugger.slug(text);
    if (m[1].length === 2) items.push({ text: ` ${m[2]}`, link: `#${id}`, indent: 0 });
  }
  return items;
};
