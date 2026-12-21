import { NextResponse } from 'next/server';
import { dbError, invalidatePublicData, readFields, requireAdmin } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase';
import { PROFILE_FIELDS } from '@/lib/resume-sections';

export async function PATCH(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { values, error: invalid } = await readFields(req, PROFILE_FIELDS, true);
  if (invalid) return invalid;

  const { error } = await supabaseAdmin()
    .from('resume_profile')
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq('id', 1);
  if (error) return dbError(error);

  invalidatePublicData();
  return NextResponse.json({ ok: true });
}
