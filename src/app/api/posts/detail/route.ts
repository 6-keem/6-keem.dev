import { NextResponse } from 'next/server';
import { checkPermission } from '@/lib/auth';
import { supabase, supabaseAdmin } from '@/lib/supabase';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const date = searchParams.get('date');

  if (!category || !date) {
    return NextResponse.json({ ok: false, message: 'category and date are required' }, { status: 400 });
  }

  const isAdmin = await checkPermission();

  // Only the admin needs drafts; everyone else goes through RLS with the public key.
  const sb = isAdmin ? supabaseAdmin() : supabase;

  const { data, error } = await sb.rpc('get_post_detail', {
    filter_category: category,
    filter_date: date,
  });

  if (error) {
    console.error(error);
    return NextResponse.json({ ok: false, message: 'Internal Server Error' }, { status: 500 });
  }

  const item = (data ?? [])[0];
  if (!item) return NextResponse.json({ ok: false, message: 'Not found' }, { status: 404 });

  if (!isAdmin && item?.post?.published === false) {
    return NextResponse.json({ ok: false, message: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, data: item }, { status: 200 });
}
