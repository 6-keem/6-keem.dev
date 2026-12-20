import { NextResponse } from 'next/server';
import { parseId, requireAdmin, restoreRow } from '@/lib/admin-api';
import { isResumeSection, RESUME_SECTIONS } from '@/lib/resume-sections';

export async function POST(_req: Request, context: { params: Promise<{ section: string; id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { section, id: idRaw } = await context.params;
  const id = parseId(idRaw);
  if (!isResumeSection(section) || id === null) return NextResponse.json({ message: 'Not found' }, { status: 404 });

  return restoreRow(RESUME_SECTIONS[section].table, id);
}
