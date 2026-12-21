import { NextResponse } from 'next/server';
import { invalidatePublicData, parseId, readFields, requireAdmin, softDeleteRow } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase';
import { PROJECT_FIELDS } from '@/lib/project';
import { projectDbError } from '../db-error';
import { checkProjectBodies } from '../check-mdx';

type Context = { params: Promise<{ id: string }> };

const notFound = () => NextResponse.json({ message: 'Not found' }, { status: 404 });

export async function PATCH(req: Request, context: Context) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const id = parseId((await context.params).id);
  if (id === null) return notFound();

  const { values, error: invalid } = await readFields(req, PROJECT_FIELDS, true);
  if (invalid) return invalid;

  const badMdx = await checkProjectBodies(values);
  if (badMdx) return badMdx;

  const { data, error } = await supabaseAdmin()
    .from('project')
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq('id', id)
    .is('deleted_at', null)
    .select('id')
    .maybeSingle();
  if (error) return projectDbError(error);
  if (!data) return notFound();

  invalidatePublicData();
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, context: Context) {
  const denied = await requireAdmin({ recentAuth: true });
  if (denied) return denied;

  const id = parseId((await context.params).id);
  if (id === null) return notFound();

  return softDeleteRow('project', id);
}
