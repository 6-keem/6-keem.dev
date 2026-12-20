import { NextResponse } from 'next/server';
import { parseId, requireAdmin, restoreRow } from '@/lib/admin-api';
import { GALLERY_TABLE } from '@/lib/gallery';

export async function POST(_req: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const id = parseId((await context.params).id);
  if (id === null) return NextResponse.json({ message: 'Not found' }, { status: 404 });

  return restoreRow(GALLERY_TABLE, id);
}
