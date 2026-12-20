import WriteClient from '@/components/write/WriteClient';
import { checkPermission } from '@/lib/auth';
import { notFound } from 'next/navigation';

type PageProps = {
  searchParams?: Promise<{ id?: string }>;
};
export default async function WritePage({ searchParams }: PageProps) {
  if (!(await checkPermission())) notFound();

  const sp = await searchParams;
  const postId = sp?.id?.trim() ?? null;

  return (
    <main className="w-full">
      <WriteClient postId={postId ?? null} />
    </main>
  );
}
