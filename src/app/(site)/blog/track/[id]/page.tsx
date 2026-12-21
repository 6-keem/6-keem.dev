import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ArticleList from '@/components/post_list/blog/ArticleList';
import TrackHeader from '@/components/post_list/blog/TrackHeader';
import { baseDomain, blogName } from '@/config/const';
import { photoUrl } from '@/lib/gallery';
import { getTrackDetail, getTrackPosts } from '@/lib/supabase-function';

type Props = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Props }): Promise<Metadata> {
  const { id } = await params;
  const numeric = Number(id);
  const detail = Number.isFinite(numeric) ? await getTrackDetail(numeric) : null;
  const title = detail ? `${detail.trackName} | ${blogName}` : blogName;
  return {
    title,
    openGraph: {
      title,
      url: `${baseDomain}/blog/track/${id}`,
      images: detail?.thumbnailUrl ? [detail.thumbnailUrl] : undefined,
    },
    twitter: {
      title,
      images: detail?.thumbnailUrl ? [detail.thumbnailUrl] : undefined,
    },
  };
}

const TrackPage = async ({ params }: { params: Props }) => {
  const { id } = await params;
  const trackId = Number(id);
  if (!Number.isFinite(trackId)) notFound();

  const [detail, posts] = await Promise.all([
    getTrackDetail(trackId),
    getTrackPosts(trackId),
  ]);
  if (!detail) notFound();

  const orderedPosts = [...posts].sort((a, b) => b.date.toString().localeCompare(a.date.toString()));

  return (
    <>
      <TrackHeader
        trackName={detail.trackName}
        description={detail.description}
        thumbnailUrl={detail.thumbnailUrl ?? photoUrl('gallery/japan/2023-7/himeji.jpg')}
        postCount={posts.length}
      />

      <section className="mx-auto mt-16 mb-24 w-full max-w-[840px] px-5">
        <ArticleList posts={orderedPosts} title="에피소드" />
      </section>
    </>
  );
};

export default TrackPage;
