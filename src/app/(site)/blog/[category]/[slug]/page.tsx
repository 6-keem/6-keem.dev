import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AdminActions from '@/components/admin/AdminActions';
import { PostBody } from '@/components/post_detail/PostBody';
import { PostFooter } from '@/components/post_detail/PostFooter';
import { SideToc } from '@/components/post_detail/SideToc';
import { PostHeader } from '@/components/post_detail/PostHeader';
import { TocRegistrar } from '@/components/post_list/TocRegister';
import { checkPermission } from '@/lib/auth';
import { baseDomain, blogDesc, blogName, defaultShareImage } from '@/config/const';
import { parseToc } from '@/lib/post';
import {
  getPostDetail,
  getPostsIndex,
} from '@/lib/supabase-function';

type Props = Promise<{
  category: string;
  slug: string;
}>;

export const revalidate = 3600;

export async function generateStaticParams() {
  const idx = await getPostsIndex();
  return idx.map((p) => ({ category: p.category, slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Props }): Promise<Metadata> {
  const { category, slug } = await params;
  const decodedCategory = decodeURIComponent(category);
  const decodedSlug = decodeURIComponent(slug);
  const isAdmin = await checkPermission();
  const detail = await getPostDetail(decodedCategory, decodedSlug, { includeUnpublished: isAdmin });
  const post = detail[0];
  if (!post) {
    return { title: blogName };
  }

  const url = `${baseDomain}/blog/${encodeURIComponent(decodedCategory)}/${encodeURIComponent(decodedSlug)}`;
  const images = [post.thumbnail || defaultShareImage];
  const description = post.description || blogDesc;
  const title = `${post.title} | ${blogName}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images,
    },
  };
}

const PostDetail = async ({ params }: { params: Props }) => {
  const category = decodeURIComponent((await params).category);
  const slug = decodeURIComponent((await params).slug);

  const isAdmin = await checkPermission();
  const detail = await getPostDetail(category, slug, { includeUnpublished: isAdmin });
  const currentPost = detail[0];
  if (!currentPost) notFound();

  const toc = parseToc(currentPost.content);

  return (
    <div className="prose break-keep wrap-break-word mx-auto w-full px-5 dark:prose-invert sm:px-6 max-w-[750px]">
      <TocRegistrar toc={toc} />
      <div className=" mx-auto w-full">
        <PostHeader
          post={currentPost}
          url={`${baseDomain}/blog/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`}
        />
        <article className="relative">
          <PostBody currentPost={currentPost} />
          <SideToc toc={toc} />
        </article>
      </div>
      <PostFooter currentPost={currentPost} />
      <AdminActions postId={currentPost.id} />
    </div>
  );
};

export default PostDetail;
