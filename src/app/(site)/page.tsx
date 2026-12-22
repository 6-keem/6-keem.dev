import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AdminActions from '@/components/admin/AdminActions';
import PostListPage from '@/components/post_list/PostListPage';
import { baseDomain, blogDesc, blogName, defaultShareImage } from '@/config/const';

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

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const title = blogName;
  const page = Number((await searchParams).page);
  const url = Number.isInteger(page) && page > 1 ? `${baseDomain}/?page=${page}` : baseDomain;
  return {
    title,
    description: blogDesc,
    alternates: { canonical: url },
    openGraph: {
      images: [defaultShareImage],
      title,
      description: blogDesc,
      url,
    },
    twitter: {
      images: [defaultShareImage],
      title,
      description: blogDesc,
    },
  };
}

export default Home;
