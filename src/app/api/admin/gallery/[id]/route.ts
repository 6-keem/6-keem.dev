import { NextResponse } from 'next/server';
import { dbError, invalidatePublicData, parseId, readFields, requireAdmin, softDeleteRow } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase';
import { editableFields } from '@/lib/admin-fields';
import { GALLERY_FIELDS, GALLERY_TABLE, toGalleryRow } from '@/lib/gallery';

type Context = { params: Promise<{ id: string }> };

const notFound = () => NextResponse.json({ message: 'Not found' }, { status: 404 });

export async function PATCH(req: Request, context: Context) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const id = parseId((await context.params).id);
  if (id === null) return notFound();

  const { values, error: invalid } = await readFields(req, editableFields(GALLERY_FIELDS), true);
  if (invalid) return invalid;
  const row = toGalleryRow(values);
  if (!row) return NextResponse.json({ message: '날짜는 YYYY-MM-DD 형식이어야 합니다.' }, { status: 400 });

  const { data, error } = await supabaseAdmin()
    .from(GALLERY_TABLE)
    .update(row)
    .eq('id', id)
    .is('deleted_at', null)
    .select('id')
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return notFound();

  invalidatePublicData();
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, context: Context) {
  const denied = await requireAdmin({ recentAuth: true });
  if (denied) return denied;

  const id = parseId((await context.params).id);
  if (id === null) return notFound();

  return softDeleteRow(GALLERY_TABLE, id);
}
