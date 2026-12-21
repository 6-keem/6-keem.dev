import {
  getHeroPosts,
  getPostsCount,
  getPostsLazy,
} from '@/lib/supabase-function';
import type { Post, PostSummary } from '@/config/types';
import { checkPermission } from '@/lib/auth';
import HeroSlider from './blog/HeroSlider';
import PaginatedArticleList from './blog/PaginatedArticleList';

const PAGE_SIZE = 5;

const toSummary = ({ id, title, category, description, date, thumbnail, published }: Post): PostSummary => ({
  id,
  title,
  category,
  description,
  date,
  thumbnail,
  published,
});

interface PostListProps {
  category?: string;
  page?: number;
}

const PostListPage = async ({ category, page = 1 }: PostListProps) => {
  const isRoot = !category;
  const safePage = Math.max(1, page);
  const offset = (safePage - 1) * PAGE_SIZE;

  const isAdmin = await checkPermission();
  const adminOpts = { includeUnpublished: isAdmin };
  const [pagePosts, totalCount, heroPosts] = await Promise.all([
    getPostsLazy(category, PAGE_SIZE, offset, adminOpts),
    getPostsCount(category, adminOpts),
    getHeroPosts(),
  ]);
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const basePath = category ? `/blog/${category}` : '/blog';

  return (
    <>
      {isRoot && <HeroSlider posts={heroPosts.map(toSummary)} />}

      <section className="mx-auto mt-24 mb-24 w-full max-w-[840px] px-5">
        <main>
          <PaginatedArticleList
            posts={pagePosts.map(toSummary)}
            category={category}
            currentPage={safePage}
            totalPages={totalPages}
            basePath={basePath}
          />
        </main>
      </section>
    </>
  );
};

export default PostListPage;
