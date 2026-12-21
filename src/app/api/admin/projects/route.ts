import { NextResponse } from 'next/server';
import { invalidatePublicData, readFields, requireAdmin } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase';
import { PROJECT_FIELDS } from '@/lib/project';
import { projectDbError } from './db-error';
import { checkProjectBodies } from './check-mdx';

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { values, error: invalid } = await readFields(req, PROJECT_FIELDS);
  if (invalid) return invalid;

  const badMdx = await checkProjectBodies(values);
  if (badMdx) return badMdx;

  const { data, error } = await supabaseAdmin().from('project').insert(values).select('id').single();
  if (error) return projectDbError(error);

  invalidatePublicData();
  return NextResponse.json({ ok: true, data }, { status: 201 });
}
