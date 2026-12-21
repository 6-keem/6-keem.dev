import AdminActions from '@/components/admin/AdminActions';
import PostListPage from '@/components/post_list/PostListPage';
import { baseDomain, blogDesc, blogName } from '@/config/const';
import { Metadata } from 'next';

const Blog = async () => {
  return (
    <>
      <PostListPage />
      <AdminActions />
    </>
  );
};

export async function generateMetadata(): Promise<Metadata> {
  const title = blogName;
  const url = baseDomain;

  return {
    title,
    description: blogDesc,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: blogDesc,
      url,
    },
    twitter: {
      title,
      description: blogDesc,
    },
  };
}

export default Blog;
