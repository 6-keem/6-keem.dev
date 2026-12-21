import { NextResponse } from 'next/server';
import { dbError, invalidatePublicData, readFields, requireAdmin } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase';
import { isResumeSection, RESUME_SECTIONS } from '@/lib/resume-sections';

export async function POST(req: Request, context: { params: Promise<{ section: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { section } = await context.params;
  if (!isResumeSection(section)) return NextResponse.json({ message: 'Not found' }, { status: 404 });
  const { table, fields } = RESUME_SECTIONS[section];

  const { values, error: invalid } = await readFields(req, fields);
  if (invalid) return invalid;

  const { data, error } = await supabaseAdmin().from(table).insert({ ...(section === 'skill' && { badge_url: '' }), ...values }).select('id').single();
  if (error) return dbError(error);

  invalidatePublicData();
  return NextResponse.json({ ok: true, data }, { status: 201 });
}
