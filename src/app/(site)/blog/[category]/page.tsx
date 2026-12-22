import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import PostListPage from '@/components/post_list/PostListPage';
import { baseDomain, blogName, defaultShareImage } from '@/config/const';
import { getCategoryList } from '@/lib/supabase-function';
import AdminActions from '@/components/admin/AdminActions';

type Props = Promise<{ category: string }>;
type SearchParams = Promise<{ page?: string }>;

// 허용된 param 외 접근시 404
export const dynamicParams = false;

export async function generateStaticParams() {
  const categoryList = await getCategoryList();
  const paramList = categoryList.map((category) => ({ category }));
  return paramList;
}

export async function generateMetadata({ params, searchParams }: { params: Props; searchParams: SearchParams }): Promise<Metadata> {
  const { category } = await params;

  const decodedCategory = decodeURIComponent(category);
  const title = `${decodedCategory} | ${blogName}`;
  const description = `${blogName}의 ${decodedCategory} 글`;
  const page = Number((await searchParams).page);
  const path = `${baseDomain}/blog/${encodeURIComponent(decodedCategory)}`;
  const url = Number.isInteger(page) && page > 1 ? `${path}?page=${page}` : path;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      images: [defaultShareImage],
      title,
      description,
      url,
    },
    twitter: {
      images: [defaultShareImage],
      title,
      description,
    },
  };
}

const CategoryPage = async ({ params, searchParams }: { params: Props; searchParams: SearchParams }) => {
  const { category } = await params;
  const sp = await searchParams;
  if (sp.page !== undefined && !/^[1-9]\d*$/.test(sp.page)) notFound();
  const page = Number(sp.page ?? 1);
  const decodedCategory = decodeURIComponent(category);
  return (
    <>
      <PostListPage category={decodedCategory} page={page} />
      <AdminActions />
    </>
  );
};

export default CategoryPage;
