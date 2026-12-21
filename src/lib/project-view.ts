// Locale view of a project row for the card and dialog. Client-safe: the
// About page also builds it from pending (unsaved) edits.
import { format } from 'date-fns';
import type { Locale, Project } from '@/config/types';
import type { ProjectRow } from '@/lib/project';

const loc = (row: ProjectRow, field: string, locale: Locale) => row[`${field}_${locale}` as keyof ProjectRow] as string;

const monthFormat = {
  en: 'MMMM, yyyy',
  ko: 'yyyy년 M월',
  jp: 'yyyy年 M月',
};

// End of an ongoing period (no end date).
export const presentLang = {
  en: 'Present',
  ko: '현재',
  jp: '現在',
};

// An unsaved edit may not be a valid month yet: show it as typed.
export function month(value: string, locale: Locale) {
  try {
    // Built from the parts: "2025-06" alone is read as UTC, a month early west of it.
    const [, y, m] = /^(\d{4})-(\d{2})/.exec(value) ?? [];
    if (!y || Number(m) < 1 || Number(m) > 12) return value;
    return format(new Date(Number(y), Number(m) - 1, 1), monthFormat[locale]);
  } catch {
    return value;
  }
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
    startMonthString: month(row.start_month, locale),
    endMonthString: row.end_month ? month(row.end_month, locale) : presentLang[locale],
  };
}
