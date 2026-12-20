import {
  getHeroPosts,
  getPostsCount,
  getPostsLazy,
  getTrackSummary,
} from '@/lib/supabase-function';
import { checkPermission } from '@/lib/auth';
import HeroSlider from './blog/HeroSlider';
import PaginatedArticleList from './blog/PaginatedArticleList';
import TrackSection, { TrackCardData } from './blog/TrackSection';

const PAGE_SIZE = 5;

interface PostListProps {
  category?: string;
  page?: number;
}

async function loadTrackCards(): Promise<TrackCardData[]> {
  const summary = await getTrackSummary();
  return summary.map((t) => ({
    id: t.id,
    name: t.trackName,
    description: t.description ?? t.firstPostDescription,
    count: t.postCount,
    thumbnail: t.thumbnailUrl ?? t.firstPostThumbnail,
    href: `/blog/track/${t.id}`,
  } satisfies TrackCardData));
}

const PostListPage = async ({ category, page = 1 }: PostListProps) => {
  const isRoot = !category;
  const safePage = Math.max(1, page);
  const offset = (safePage - 1) * PAGE_SIZE;

  const isAdmin = await checkPermission();
  const adminOpts = { includeUnpublished: isAdmin };
  const [pagePosts, totalCount, heroPosts, tracks] = await Promise.all([
    getPostsLazy(category, PAGE_SIZE, offset, adminOpts),
    getPostsCount(category, adminOpts),
    getHeroPosts(),
    isRoot ? loadTrackCards() : Promise.resolve([]),
  ]);
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const basePath = category ? `/blog/${category}` : '/blog';

  return (
    <>
      {isRoot && <HeroSlider posts={heroPosts} />}

      <section className="mx-auto mt-20 md:mt-24 w-full max-w-[1130px] px-4 md:px-12">
        <main>
          <PaginatedArticleList
            posts={pagePosts}
            category={category}
            currentPage={safePage}
            totalPages={totalPages}
            basePath={basePath}
          />
        </main>
      </section>

      {isRoot && <TrackSection tracks={tracks} />}
    </>
  );
};

export default PostListPage;
