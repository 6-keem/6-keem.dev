import { NextResponse } from 'next/server';
import { checkPermission } from '@/lib/auth';
import { invalidatePublicData } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase';
import { hasPostUrlConflict } from '@/lib/supabase-function';
import { checkMdx } from '@/lib/mdx-options';
import plasticTheme from '@/../plastic-theme.json';

export async function POST(req: Request) {
  if (!(await checkPermission())) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  const supabase = supabaseAdmin();

  try {
    const form = await req.formData();

    const metaRaw = form.get('meta');
    const content = String(form.get('content') ?? '');
    const published = String(form.get('published') ?? 'false') === 'true';

    if (!metaRaw || typeof metaRaw !== 'string') {
      return NextResponse.json({ message: 'meta is required' }, { status: 400 });
    }

    const meta = JSON.parse(metaRaw) as {
      title: string;
      desc: string;
      tags: string[];
      trackId?: number | null;
      thumbnailUrl?: string;
      category?: string;
      isHero?: boolean;
    };

    if (!meta.title?.trim()) {
      return NextResponse.json({ message: 'title is required' }, { status: 400 });
    }

    const trackId = meta.trackId ?? null;
    const category = meta.category?.trim() || 'Daily';
    const date = new Date().toISOString();

    if (await hasPostUrlConflict(category, date)) {
      return NextResponse.json({ message: '같은 카테고리에 오늘 날짜의 글이 이미 있어요. 글 주소가 겹치므로 다른 카테고리를 선택해 주세요.' }, { status: 409 });
    }

    // Drafts may hold broken MDX; publishing may not.
    if (published) {
      const mdxError = await checkMdx(content, plasticTheme);
      if (mdxError) return NextResponse.json({ message: `MDX 오류: ${mdxError}` }, { status: 400 });
    }

    const { data, error } = await supabase.rpc('create_post', {
      title: meta.title,
      description: meta.desc ?? '',
      category,
      date,
      track_id: trackId,
      thumbnail: meta.thumbnailUrl ?? '',
      content,
      tag: (meta.tags ?? []).join(','),
      published,
    });

    if (error) throw error;

    const newPostId = (data as any)?.post?.id ?? null;
    if (newPostId && meta.isHero) {
      const { error: heroErr } = await supabase
        .from('hero_post')
        .upsert({ post_id: newPostId }, { onConflict: 'post_id' });
      if (heroErr) console.error('hero_post insert failed', heroErr);
    }

    invalidatePublicData();
    return NextResponse.json({ ok: true, data }, { status: 200 });
  } catch (e: any) {
    console.error(e);
    // The post may be saved even though a later step failed.
    invalidatePublicData();
    return NextResponse.json({ ok: false, message: e?.message ?? 'Internal Server Error' }, { status: 500 });
  }
}
