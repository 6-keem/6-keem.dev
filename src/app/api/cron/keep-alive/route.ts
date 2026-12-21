import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Never cache the response or the Supabase fetches: every call must reach Postgres.
export const dynamic = 'force-dynamic';

// Called daily by Vercel Cron (vercel.json), which sends CRON_SECRET as a bearer
// token. Supabase pauses Free projects after 7 days of low database activity.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const results = await Promise.all(
    ['post', 'project', 'category'].map((table) => supabase.from(table).select('id').limit(1)),
  );

  const errors = results.flatMap(({ error }) => error ?? []);
  if (errors.length > 0) {
    console.error('keep-alive query failed', errors);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
