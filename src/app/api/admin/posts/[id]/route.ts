import { NextResponse } from 'next/server';
import { checkPermission } from '@/lib/auth';
import { invalidatePublicData, requireAdmin } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase';
import { hasPostUrlConflict } from '@/lib/supabase-function';
import { checkMdx } from '@/lib/mdx-options';
import plasticTheme from '@/../plastic-theme.json';

function unauthorized() {
  return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
}

function badRequest(message: string) {
  return NextResponse.json({ message }, { status: 400 });
}

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await checkPermission())) return unauthorized();

  const { id: idRaw } = await context.params;
  const id = Number(idRaw);
  if (!Number.isFinite(id)) return badRequest('Invalid id');

  const sb = supabaseAdmin();

  const { data, error } = await sb
    .from('post')
    .select(
      `
    id,
    title,
    description,
    category,
    date,
    thumbnail,
    track_id,
    published,
    post_detail:post_detail!post_detail_post_id_fkey (
      content,
      tag,
      created_at,
      updated_at
    ),
    track:track_id (
      id,
      track_name
    )
  `
    )
    .eq('id', id)
    .single();

  if (error) {
    console.error(error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
  if (!data) return NextResponse.json({ message: 'Not found' }, { status: 404 });

  const detail = Array.isArray(data.post_detail) ? data.post_detail[0] : data.post_detail;

  const { data: heroRow } = await sb.from('hero_post').select('id').eq('post_id', id).maybeSingle();

  const meta = {
    title: data.title ?? '',
    desc: data.description ?? '',
    category: data.category ?? '',
    tags: detail?.tag ?? [],
    trackId: data.track_id ?? null,
    trackName: (data.track as any)?.track_name ?? '',
    thumbnailUrl: data.thumbnail ?? '',
    isHero: !!heroRow,
  };

  const content = detail?.content ?? '';

  return NextResponse.json(
    {
      ok: true,
      meta,
      content,
      post: {
        id: data.id,
        published: data.published,
        date: data.date,
        trackId: data.track_id,
      },
    },
    { status: 200 }
  );
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin({ recentAuth: true });
  if (denied) return denied;

  const { id: idRaw } = await context.params;
  const id = Number(idRaw);
  if (!Number.isFinite(id)) return badRequest('Invalid id');

  const sb = supabaseAdmin();

  // The detail row must go first (it references the post). Keep a copy so a
  // failed post delete can put the content back instead of orphaning the post.
  const { data: detail, error: readErr } = await sb.from('post_detail').select('*').eq('post_id', id).maybeSingle();
  if (readErr) {
    console.error(readErr);
    return NextResponse.json({ message: readErr.message }, { status: 500 });
  }

  const { error: detailErr } = await sb.from('post_detail').delete().eq('post_id', id);
  if (detailErr) {
    console.error(detailErr);
    return NextResponse.json({ message: detailErr.message }, { status: 500 });
  }

  const { error: postErr } = await sb.from('post').delete().eq('id', id);
  if (postErr) {
    console.error(postErr);
    if (detail) {
      const { error: restoreErr } = await sb.from('post_detail').upsert(detail, { onConflict: 'post_id' });
      if (restoreErr) console.error('post_detail restore failed', restoreErr);
    }
    invalidatePublicData();
    return NextResponse.json({ message: postErr.message }, { status: 500 });
  }

  invalidatePublicData();
  return NextResponse.json({ ok: true }, { status: 200 });
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await checkPermission())) return unauthorized();

  const { id: idRaw } = await context.params;
  const id = Number(idRaw);
  if (!Number.isFinite(id)) return badRequest('Invalid id');

  try {
    const form = await req.formData();
    const metaRaw = form.get('meta');
    const content = String(form.get('content') ?? '');
    const published = String(form.get('published') ?? 'false') === 'true';

    if (!metaRaw || typeof metaRaw !== 'string') return badRequest('meta is required');

    const meta = JSON.parse(metaRaw) as {
      title: string;
      desc: string;
      category: string;
      tags: string[];
      trackId?: number | null;
      thumbnailUrl?: string;
      isHero?: boolean;
    };

    const sb = supabaseAdmin();
    const trackId = meta.trackId ?? null;
    const category = meta.category?.trim() || 'Daily';

    const { data: current, error: currentErr } = await sb.from('post').select('category, date').eq('id', id).maybeSingle();
    if (currentErr) throw currentErr;
    if (!current) return NextResponse.json({ message: 'Not found' }, { status: 404 });

    if (category !== current.category && (await hasPostUrlConflict(category, current.date, id))) {
      return NextResponse.json({ message: '선택한 카테고리에 같은 날짜의 글이 이미 있어요. 글 주소가 겹쳐서 옮길 수 없어요.' }, { status: 409 });
    }

    // Drafts may hold broken MDX; publishing may not.
    if (published) {
      const mdxError = await checkMdx(content, plasticTheme);
      if (mdxError) return badRequest(`MDX 오류: ${mdxError}`);
    }

    const { error: postErr } = await sb
      .from('post')
      .update({
        title: meta.title ?? '',
        description: meta.desc ?? '',
        category,
        thumbnail: meta.thumbnailUrl ?? '',
        track_id: trackId,
        published,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (postErr) throw postErr;

    const { error: detailErr } = await sb.from('post_detail').upsert(
      {
        post_id: id,
        content,
        tag: meta.tags ?? [],
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'post_id' }
    );

    if (detailErr) throw detailErr;

    if (meta.isHero) {
      const { error: heroErr } = await sb
        .from('hero_post')
        .upsert({ post_id: id }, { onConflict: 'post_id' });
      if (heroErr) throw heroErr;
    } else {
      const { error: heroErr } = await sb.from('hero_post').delete().eq('post_id', id);
      if (heroErr) throw heroErr;
    }

    invalidatePublicData();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    console.error(e);
    // Part of the update may be saved even though a later step failed.
    invalidatePublicData();
    return NextResponse.json({ ok: false, message: e?.message ?? 'Internal Server Error' }, { status: 500 });
  }
}
