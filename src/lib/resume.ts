import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import type { Locale } from '@/config/types';
import { PUBLIC_DATA_TAG, supabase, supabaseAdmin } from '@/lib/supabase';
import { RESUME_SECTIONS, type EmploymentType, type LanguageLevel, type ResumeSection } from '@/lib/resume-sections';

type Localized<K extends string> = { [P in `${K}_${Locale}`]: string };

export type ResumeProfile = Localized<'name' | 'initials' | 'about' | 'summary' | 'location'> & {
  location_link: string | null;
  avatar_url: string | null;
  email: string | null;
};

type Item = {
  id: number;
  sort_order: number;
};

export type ResumeWorkPoint = Item & Localized<'text'> & { work_id: number; project_slug: string | null };
export type ResumeWork = Item &
  Localized<'company' | 'title' | 'description'> & {
    link: string | null;
    employment_type: EmploymentType | null;
    start_date: string;
    end_date: string | null;
  };
export type ResumeEducation = Item & Localized<'school' | 'degree'> & { start_date: string; end_date: string | null; gpa: string | null };
export type ResumeAward = Item & Localized<'text'> & { education_id: number };
export type ResumeCertification = Item & Localized<'name' | 'issuer'> & { issued_date: string; score: string | null };
export type ResumeLanguage = Item & Localized<'name'> & { proficiency: LanguageLevel | null };
export type ResumeSocial = Item & { name: string; url: string; icon: string };
export type ResumeSkill = Item & { name: string; badge_url: string; line: number };

// Picks the column of `field` for `locale`, e.g. loc(work, 'company', 'en') -> work.company_en.
export function loc<K extends string>(row: Localized<K>, field: K, locale: Locale): string {
  return row[`${field}_${locale}` as `${K}_${Locale}`];
}

async function list<T>(section: ResumeSection, order: string[] = ['sort_order', 'id']): Promise<T[]> {
  let q = supabase.from(RESUME_SECTIONS[section].table).select('*').is('deleted_at', null);
  for (const col of order) q = q.order(col, { ascending: true });
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as T[];
}

// Everything the About page shows (non-deleted rows only). Cached across
// requests until an admin write; deduped per request.
export const getResume = cache(unstable_cache(async () => {
  const [profileRes, work, points, education, awards, certifications, languages, social, skills] = await Promise.all([
    supabase.from('resume_profile').select('*').eq('id', 1).single(),
    list<ResumeWork>('work'),
    list<ResumeWorkPoint>('work-point'),
    list<ResumeEducation>('education'),
    list<ResumeAward>('education-award'),
    list<ResumeCertification>('certification'),
    list<ResumeLanguage>('language'),
    list<ResumeSocial>('social'),
    list<ResumeSkill>('skill', ['line', 'sort_order', 'id']),
  ]);
  if (profileRes.error) throw profileRes.error;

  return {
    profile: profileRes.data as ResumeProfile,
    work,
    points,
    education,
    awards,
    certifications,
    languages,
    social,
    skills,
  };
  // The key changes with the shape: a cached result outlives a deployment.
}, ['resume-2'], { tags: [PUBLIC_DATA_TAG], revalidate: 3600 }));

export type ResumeTrash = Record<ResumeSection, ({ id: number } & Record<string, unknown>)[]>;

// Soft-deleted rows per section, for the admin trash. Uses the secret key:
// RLS hides deleted rows from the public client.
export async function getResumeTrash(): Promise<ResumeTrash> {
  const sb = supabaseAdmin();
  const sections = Object.keys(RESUME_SECTIONS) as ResumeSection[];
  const results = await Promise.all(
    sections.map((s) =>
      sb.from(RESUME_SECTIONS[s].table).select('*').not('deleted_at', 'is', null).order('deleted_at', { ascending: false })
    )
  );
  return Object.fromEntries(
    sections.map((s, i) => {
      const { data, error } = results[i];
      if (error) throw error;
      return [s, data ?? []];
    })
  ) as ResumeTrash;
}
