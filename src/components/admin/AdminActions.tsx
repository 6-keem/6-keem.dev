import Link from 'next/link';
import { Pencil, Plus } from 'lucide-react';
import { checkPermission } from '@/lib/auth';
import DeletePostButton from './DeletePostButton';
import Dock from './Dock';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Props = {
  postId?: number | null;
};

export default async function AdminActions({ postId }: Props) {
  const isAdmin = await checkPermission();
  if (!isAdmin) return null;

  const ghost = 'h-10 gap-1.5 rounded-full px-2.5 no-underline md:px-3.5';
  const primary = 'h-10 gap-1.5 rounded-full px-3 font-semibold no-underline shadow-none md:px-[18px]';

  return (
    <Dock>
      {postId != null ? (
        <>
          <DeletePostButton postId={postId} className={cn(buttonVariants({ variant: 'ghost' }), ghost)} />
          <Button asChild variant="ghost" className={ghost}>
            <Link href="/editor" aria-label="새 글 작성">
              <Plus />
              새 글
            </Link>
          </Button>
          <Button asChild className={primary}>
            <Link href={`/editor?id=${postId}`} aria-label="이 글 수정">
              <Pencil />
              수정
            </Link>
          </Button>
        </>
      ) : (
        <Button asChild className={primary}>
          <Link href="/editor">
            <Plus />
            새 글 작성
          </Link>
        </Button>
      )}
    </Dock>
  );
}
