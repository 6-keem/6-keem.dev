import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { checkPermission } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

const BUCKET = process.env.SUPABASE_BUCKET!;
const MAX_BYTES = 5 * 1024 * 1024;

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
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'only image/* allowed' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'file too large' }, { status: 400 });
    }

    const ext = file.name.split('.').pop() || 'png';
    const path = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`;

    const supabase = supabaseAdmin();
    const arrayBuffer = await file.arrayBuffer();
    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, arrayBuffer, {
      contentType: file.type,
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
