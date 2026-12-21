import { NextResponse } from 'next/server';
import { dbError, invalidatePublicData, readFields, requireAdmin } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase';
import { GALLERY_FIELDS, GALLERY_TABLE, toGalleryRow } from '@/lib/gallery';

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { values, error: invalid } = await readFields(req, GALLERY_FIELDS);
  if (invalid) return invalid;
  const row = toGalleryRow({ tags: '', ...values });
  if (!row) return NextResponse.json({ message: '날짜는 YYYY-MM-DD 형식이어야 합니다.' }, { status: 400 });

  const { data, error } = await supabaseAdmin().from(GALLERY_TABLE).insert(row).select('id').single();
  if (error) return dbError(error);

  invalidatePublicData();
  return NextResponse.json({ ok: true, data }, { status: 201 });
}
