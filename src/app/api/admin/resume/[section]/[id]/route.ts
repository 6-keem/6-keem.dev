import { NextResponse } from 'next/server';
import { dbError, invalidatePublicData, parseId, readFields, requireAdmin, softDeleteRow } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase';
import { isResumeSection, RESUME_SECTIONS } from '@/lib/resume-sections';

type Context = { params: Promise<{ section: string; id: string }> };

async function target(context: Context) {
  const { section, id: idRaw } = await context.params;
  const id = parseId(idRaw);
  if (!isResumeSection(section) || id === null) return null;
  return { ...RESUME_SECTIONS[section], id };
}

const notFound = () => NextResponse.json({ message: 'Not found' }, { status: 404 });

export async function PATCH(req: Request, context: Context) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const t = await target(context);
  if (!t) return notFound();

  const { values, error: invalid } = await readFields(req, t.fields, true);
  if (invalid) return invalid;

  const { data, error } = await supabaseAdmin()
    .from(t.table)
    .update(values)
    .eq('id', t.id)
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

  const t = await target(context);
  if (!t) return notFound();

  return softDeleteRow(t.table, t.id);
}
