import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { format } from 'date-fns';
import type { Locale, Project } from '@/config/types';
import type { FieldDef } from '@/lib/admin-fields';
import { PUBLIC_DATA_TAG, supabase, supabaseAdmin } from '@/lib/supabase';
import { loc } from '@/lib/resume';

type Localized<K extends string> = { [P in `${K}_${Locale}`]: string };

export type ProjectRow = Localized<'title' | 'description' | 'tags' | 'body'> & {
  id: number;
  slug: string;
  link: string | null;
  start_month: string;
  end_month: string | null;
};

// Fields the admin edits (used by /api/admin/projects and the edit form).
export const PROJECT_FIELDS: FieldDef[] = [
  { name: 'slug', label: 'slug (경력 세부 항목에서 연결할 때 사용)', required: true },
  { name: 'title', label: '제목', localized: true },
  { name: 'description', label: '설명', localized: true },
  { name: 'tags', label: '태그 (쉼표로 구분)', localized: true },
  { name: 'link', label: '링크' },
  { name: 'start_month', label: '시작 (YYYY-MM)', required: true },
  { name: 'end_month', label: '종료 (YYYY-MM, 비우면 현재)' },
  { name: 'body', label: '본문 (MDX)', localized: true, kind: 'textarea', rows: 16 },
];

const monthFormat = {
  en: 'MMMM, yyyy',
  ko: 'yyyy년 M월',
  jp: 'yyyy年 M月',
};

const presentLang = {
  en: 'present',
  ko: '현재',
  jp: '現在',
};

// Non-deleted projects, newest first. Cached across requests until an admin
// write; deduped per request.
export const getProjectRows = cache(unstable_cache(async (): Promise<ProjectRow[]> => {
  const { data, error } = await supabase
    .from('project')
    .select('*')
    .is('deleted_at', null)
    .order('start_month', { ascending: false })
    .order('id', { ascending: true });
  if (error) throw error;
  return (data ?? []) as ProjectRow[];
}, ['project-rows'], { tags: [PUBLIC_DATA_TAG] }));

// Soft-deleted projects for the admin trash. Uses the secret key: RLS hides
// deleted rows from the public client.
export async function getProjectTrash(): Promise<ProjectRow[]> {
  const { data, error } = await supabaseAdmin()
    .from('project')
    .select('*')
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as ProjectRow[];
}

// The shape the project card and dialog render for one locale.
export function toProject(row: ProjectRow, locale: Locale): Project {
  return {
    slug: row.slug,
    title: loc(row, 'title', locale),
    desc: loc(row, 'description', locale),
    tags: loc(row, 'tags', locale),
    content: loc(row, 'body', locale),
    link: row.link ?? undefined,
    startMonth: row.start_month,
    endMonth: row.end_month ?? '',
    startMonthString: format(row.start_month, monthFormat[locale]),
    endMonthString: row.end_month ? format(row.end_month, monthFormat[locale]) : presentLang[locale],
  };
}
