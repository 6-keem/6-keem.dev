import type { PostSummary } from '@/config/types';
import ArticleList from './ArticleList';
import Pagination from './Pagination';

interface Props {
  posts: PostSummary[];
  category?: string;
  currentPage: number;
  totalPages: number;
  basePath: string;
}

export default function PaginatedArticleList({ posts, category, currentPage, totalPages, basePath }: Props) {
  const title = category ?? '전체 아티클';

  return (
    <div id="article-list-top" className="scroll-mt-20">
      <ArticleList posts={posts} title={title} />
      <Pagination currentPage={currentPage} totalPages={totalPages} basePath={basePath} anchorId="article-list-top" />
    </div>
  );
}
