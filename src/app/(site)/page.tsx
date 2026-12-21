import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AdminActions from '@/components/admin/AdminActions';
import PostListPage from '@/components/post_list/PostListPage';
import { baseDomain, blogName, blogThumbnailURL } from '@/config/const';

type SearchParams = Promise<{ page?: string }>;

const Home = async ({ searchParams }: { searchParams: SearchParams }) => {
  const sp = await searchParams;
  // Only positive whole numbers are pages.
  if (sp.page !== undefined && !/^[1-9]\d*$/.test(sp.page)) notFound();
  const page = Number(sp.page ?? 1);

  return (
    <>
      <PostListPage page={page} />
      <AdminActions />
    </>
  );
};

export async function generateMetadata(): Promise<Metadata> {
  const title = blogName;
  return {
    title,
    alternates: { canonical: baseDomain },
    openGraph: {
      title,
      url: baseDomain,
      images: [blogThumbnailURL],
    },
    twitter: {
      title,
      images: [blogThumbnailURL],
    },
  };
}

export default Home;
