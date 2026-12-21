// ============ 테스트 중 ==================
export interface PostInfo {
  id: number;
  title: string;
  category: string;
  description: string;
  date: string;
  trackId: number | null;
  thumbnail: string;
  published?: boolean;
}

export interface PostDetail {
  id: number;
  content: string;
  tag: string[];
  post_id: number;
}

export interface Post extends PostInfo, PostDetail {}

// What the post lists show: no content or tags, so they are not sent to the browser.
export type PostSummary = Pick<PostInfo, 'id' | 'title' | 'category' | 'description' | 'date' | 'thumbnail' | 'published'>;

export interface TrackInfo {
  id: number;
  trackName: string;
}

// ============ 테스트 중 ==================

export interface HeadingItem {
  text: string;
  link: string;
  indent: number;
}

export interface ProjectMatter {
  title: string;
  desc: string;
  startMonth: string;
  endMonth: string;
  tags: string;
  gitRepoUrl?: string;
  link?: string;
}

export interface Project extends ProjectMatter {
  slug: string;
  startMonthString: string;
  endMonthString?: string;
  content: string;
}

// Locales of the About page (content lives in the resume_* tables).
export const DATAS = {
  en: {
    aboutClassName: '',
  },
  ko: {
    aboutClassName: 'whitespace-normal',
  },
  jp: {
    aboutClassName: 'whitespace-normal',
  },
};

export type Locale = keyof typeof DATAS;

export interface Photo {
  id: number;
  title: string;
  thumbnail: string;
  tags: string[];
  location: string;
  takenOn?: string;
}
