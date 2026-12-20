import { NextResponse } from 'next/server';
import { dbError, requireAdmin } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase';
import { GALLERY_TABLE } from '@/lib/gallery';

const BUCKET = process.env.SUPABASE_BUCKET!;
// Paths made by POST /api/uploads/images with folder=gallery.
const UPLOAD_PATH = /^gallery\/\d{4}-\d{2}-\d{2}\/[0-9a-f-]{36}\.(png|jpg|gif|webp|avif)$/;

// Removes a file uploaded for a new gallery photo that was cancelled before
// it was saved. A file any gallery row points at (deleted rows included) is kept.
export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { path } = await req.json().catch(() => ({}));
  if (typeof path !== 'string' || !UPLOAD_PATH.test(path)) {
    return NextResponse.json({ message: 'Invalid path' }, { status: 400 });
  }

  const supabase = supabaseAdmin();
  const { data, error } = await supabase.from(GALLERY_TABLE).select('id').eq('storage_path', path).limit(1);
  if (error) return dbError(error);
  if (data.length) return NextResponse.json({ ok: true, kept: true });

  const { error: removeError } = await supabase.storage.from(BUCKET).remove([path]);
  if (removeError) return dbError(removeError);
  return NextResponse.json({ ok: true });
}
