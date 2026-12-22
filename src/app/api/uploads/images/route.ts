import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { checkPermission } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

const BUCKET = process.env.SUPABASE_BUCKET!;
const MAX_BYTES = 5 * 1024 * 1024;

// Raster formats only: SVG can carry script, and the extension comes from this
// map rather than the client's file name.
const EXT_BY_TYPE: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

export async function POST(req: Request) {
  try {
    if (!(await checkPermission())) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const form = await req.formData();
    const file = form.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'file is required' }, { status: 400 });
    }
    const ext = EXT_BY_TYPE[file.type];
    if (!ext) {
      return NextResponse.json({ error: 'only png, jpg, gif, webp, avif allowed' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'file too large' }, { status: 400 });
    }

    // Gallery uploads go under gallery/ so the gallery's cancel route can only
    // ever delete gallery files.
    const folder = form.get('folder') === 'gallery' ? 'gallery/' : '';
    const path = `${folder}${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`;

    const supabase = supabaseAdmin();
    const arrayBuffer = await file.arrayBuffer();
    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, arrayBuffer, {
      contentType: file.type,
      // File names are unique, so browsers and the optimizer can keep a copy for a year.
      cacheControl: '31536000',
      upsert: false,
    });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

    return NextResponse.json({ url: data.publicUrl, path });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'unknown error' }, { status: 500 });
  }
}
