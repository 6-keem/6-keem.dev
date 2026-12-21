// Helpers for /api/admin/* route handlers.
import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { checkPermission, isRecentlySignedIn } from '@/lib/auth';
import { PUBLIC_DATA_TAG, supabaseAdmin } from '@/lib/supabase';
import { REAUTH_REQUIRED, validateFields, type FieldDef } from '@/lib/admin-fields';

// Returns an error response to send back, or null when the request may go on.
// recentAuth: also require a sign-in within RECENT_AUTH_WINDOW_MS (for deletes).
export async function requireAdmin({ recentAuth = false } = {}): Promise<NextResponse | null> {
  if (!(await checkPermission())) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  if (recentAuth && !(await isRecentlySignedIn())) {
    return NextResponse.json({ code: REAUTH_REQUIRED, message: '삭제하려면 GitHub로 다시 로그인해야 합니다.' }, { status: 403 });
  }
  return null;
}

// Parses a JSON body and validates it against `fields` (`partial`: for updates,
// where a missing key means unchanged).
export async function readFields(req: Request, fields: FieldDef[], partial = false) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return { error: NextResponse.json({ message: 'Invalid JSON' }, { status: 400 }) };
  }
  const { values, errors } = validateFields(body ?? {}, fields, partial);
  if (errors.length) {
    return {
      error: NextResponse.json({ message: `비어 있거나 잘못된 항목: ${errors.join(', ')}`, fields: errors }, { status: 400 }),
    };
  }
  if (partial && !Object.keys(values).length) {
    return { error: NextResponse.json({ message: 'No changes' }, { status: 400 }) };
  }
  return { values };
}

export function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function dbError(error: unknown) {
  console.error(error);
  return NextResponse.json({ message: 'Database error' }, { status: 500 });
}

// Drops the cached public data (resume, projects, gallery) after an admin write.
// expire: 0 so the next request refetches and the admin sees the change at once.
export function invalidatePublicData() {
  revalidateTag(PUBLIC_DATA_TAG, { expire: 0 });
}

// Flips deleted_at on a row that is currently live (delete) or deleted (restore).
function setDeletedAt(table: string, id: number, deletedAt: string | null) {
  const q = supabaseAdmin().from(table).update({ deleted_at: deletedAt }).eq('id', id);
  return (deletedAt ? q.is('deleted_at', null) : q.not('deleted_at', 'is', null)).select('id').maybeSingle();
}

// Soft delete: the row stays in the table and can be restored from the trash.
export async function softDeleteRow(table: string, id: number) {
  const { data, error } = await setDeletedAt(table, id, new Date().toISOString());
  if (error) return dbError(error);
  if (!data) return NextResponse.json({ message: 'Not found' }, { status: 404 });
  invalidatePublicData();
  return NextResponse.json({ ok: true });
}

export async function restoreRow(table: string, id: number) {
  const { data, error } = await setDeletedAt(table, id, null);
  if (error) return dbError(error);
  if (!data) return NextResponse.json({ message: 'Not found' }, { status: 404 });
  invalidatePublicData();
  return NextResponse.json({ ok: true });
}
