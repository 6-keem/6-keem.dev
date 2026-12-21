import { NextResponse } from 'next/server';
import { LOCALES, localizedKey } from '@/lib/admin-fields';
import { checkMdx } from '@/lib/mdx-options';

// Projects have no draft state, so a body that does not compile is always rejected.
export async function checkProjectBodies(values: Record<string, unknown>) {
  for (const locale of LOCALES) {
    const message = await checkMdx(String(values[localizedKey('body', locale)] ?? ''));
    if (message) {
      return NextResponse.json({ message: `본문 (${locale.toUpperCase()}) MDX 오류: ${message}` }, { status: 400 });
    }
  }
  return null;
}
