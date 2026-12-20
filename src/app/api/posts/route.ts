import { NextResponse } from 'next/server';
import { checkPermission } from '@/lib/auth';
import { supabase, supabaseAdmin } from '@/lib/supabase';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');

  const isAdmin = await checkPermission();

  // Only the admin needs drafts; everyone else goes through RLS with the public key.
  const sb = isAdmin ? supabaseAdmin() : supabase;

  const { data, error } = await sb.rpc('get_posts', {
    filter_category: category ?? null,
  });

  if (error) {
    console.error(error);
    return NextResponse.json({ ok: false, message: 'Internal Server Error' }, { status: 500 });
  }
  const rows = (data ?? []).filter((item: any) => isAdmin || item?.post?.published === true);

  return NextResponse.json({ ok: true, data: rows, isAdmin }, { status: 200 });
}
