import { NextResponse } from 'next/server';
import { checkPermission } from '@/lib/auth';
import { invalidatePublicData } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase';

function unauthorized() {
  return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
}

export async function GET() {
  if (!(await checkPermission())) return unauthorized();

  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from('track')
    .select('id, track_name, description, thumbnail_url')
    .order('track_name', { ascending: true });

  if (error) {
    console.error(error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, data: data ?? [] }, { status: 200 });
}

export async function POST(req: Request) {
  if (!(await checkPermission())) return unauthorized();

  let body: { name?: string; description?: string | null; thumbnail_url?: string | null };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: 'Invalid JSON' }, { status: 400 });
  }

  const name = body.name?.trim();
  if (!name) return NextResponse.json({ message: 'name is required' }, { status: 400 });

  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from('track')
    .insert({
      track_name: name,
      description: body.description?.trim() || null,
      thumbnail_url: body.thumbnail_url?.trim() || null,
    })
    .select('id, track_name, description, thumbnail_url')
    .single();

  if (error) {
    console.error(error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  invalidatePublicData();
  return NextResponse.json({ ok: true, data }, { status: 201 });
}
