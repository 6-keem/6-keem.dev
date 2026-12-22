// Editable parts of the About page: which table each one lives in and which
// fields the admin can edit. Used by /api/admin/resume/* and the edit forms.
import type { FieldDef } from '@/lib/admin-fields';
import { SOCIAL_ICONS } from '@/components/about/social-icons';

const sortOrder: FieldDef = { name: 'sort_order', label: '순서', kind: 'number' };

// Label of each tech stack row: resume_skill.line is an index into this list.
export const SKILL_GROUPS = ['Frontend', 'Backend', 'Database', 'Tools'];

// Item URL of the basic info (PATCH).
export const PROFILE_URL = '/api/admin/resume/profile';

export const PROFILE_FIELDS: FieldDef[] = [
  { name: 'name', label: '이름', localized: true },
  { name: 'initials', label: '이니셜', localized: true },
  { name: 'about', label: '직함', localized: true },
  { name: 'summary', label: '소개 (Markdown)', localized: true, kind: 'textarea' },
  { name: 'location', label: '위치', localized: true },
  { name: 'location_link', label: '위치 링크' },
  { name: 'avatar_url', label: '아바타 URL' },
  { name: 'email', label: '이메일' },
];

// Language levels (LinkedIn's five): `resume_language.proficiency` holds the key.
export const LANGUAGE_LEVELS = {
  elementary: { ko: '초급', en: 'Beginner', jp: '初級' },
  limited_working: { ko: '중급', en: 'Intermediate', jp: '中級' },
  professional_working: { ko: '상급', en: 'Advanced', jp: '上級' },
  full_professional: { ko: '원어민 수준', en: 'Near-native', jp: 'ネイティブレベル' },
  native_bilingual: { ko: '원어민', en: 'Native', jp: 'ネイティブ' },
} as const satisfies Record<string, Record<'ko' | 'en' | 'jp', string>>;

export type LanguageLevel = keyof typeof LANGUAGE_LEVELS;

// Employment types of a work entry: `resume_work.employment_type` holds the key.
export const EMPLOYMENT_TYPES = {
  full_time: { ko: '정규직', en: 'Full-time', jp: '正社員' },
  contract: { ko: '계약직', en: 'Contract', jp: '契約社員' },
  internship: { ko: '인턴', en: 'Internship', jp: 'インターン' },
  part_time: { ko: '아르바이트', en: 'Part-time', jp: 'アルバイト' },
  freelance: { ko: '프리랜서', en: 'Freelance', jp: 'フリーランス' },
} as const satisfies Record<string, Record<'ko' | 'en' | 'jp', string>>;

export type EmploymentType = keyof typeof EMPLOYMENT_TYPES;

export const RESUME_SECTIONS = {
  work: {
    table: 'resume_work',
    labelKey: 'company_ko',
    fields: [
      { name: 'company', label: '회사', localized: true },
      { name: 'title', label: '직무', localized: true },
      { name: 'description', label: '설명', localized: true },
      { name: 'link', label: '링크' },
      { name: 'employment_type', label: '고용 형태', options: Object.entries(EMPLOYMENT_TYPES).map(([value, l]) => ({ value, label: l.ko })) },
      { name: 'start_date', label: '시작 (예: 2025.06)', required: true },
      { name: 'end_date', label: '종료 (비우면 Present)' },
      sortOrder,
    ],
  },
  'work-point': {
    table: 'resume_work_point',
    labelKey: 'text_ko',
    fields: [
      // Options (the work list) are filled in by the page.
      { name: 'work_id', label: '경력', kind: 'number', required: true },
      { name: 'text', label: '내용', localized: true },
      { name: 'project_slug', label: '프로젝트 slug (선택)' },
      sortOrder,
    ],
  },
  education: {
    table: 'resume_education',
    labelKey: 'school_ko',
    fields: [
      { name: 'school', label: '학교', localized: true },
      { name: 'degree', label: '학위/학부', localized: true },
      { name: 'start_date', label: '시작', required: true },
      { name: 'end_date', label: '종료' },
      { name: 'gpa', label: '학점 (예: 4.0 / 4.5)' },
      sortOrder,
    ],
  },
  'education-award': {
    table: 'resume_education_award',
    labelKey: 'text_ko',
    fields: [
      // Options (the school list) are filled in by the page.
      { name: 'education_id', label: '학력', kind: 'number', required: true },
      { name: 'text', label: '수상 이름', localized: true },
      sortOrder,
    ],
  },
  certification: {
    table: 'resume_certification',
    labelKey: 'name_ko',
    fields: [
      { name: 'name', label: '자격증 이름', localized: true },
      { name: 'issuer', label: '발급 기관', localized: true },
      { name: 'issued_date', label: '취득일 (예: 2025.06)', required: true },
      { name: 'score', label: '점수 (예: N1 165/180)', maxLength: 40 },
      sortOrder,
    ],
  },
  language: {
    table: 'resume_language',
    labelKey: 'name_ko',
    fields: [
      { name: 'name', label: '언어', localized: true },
      {
        name: 'proficiency',
        label: '수준',
        required: true,
        options: Object.entries(LANGUAGE_LEVELS).map(([value, l]) => ({ value, label: l.ko })),
      },
      sortOrder,
    ],
  },
  social: {
    table: 'resume_social',
    labelKey: 'name',
    fields: [
      { name: 'name', label: '이름', required: true },
      { name: 'url', label: 'URL', required: true },
      { name: 'icon', label: '아이콘', required: true, options: Object.keys(SOCIAL_ICONS).map((k) => ({ value: k, label: k })) },
      sortOrder,
    ],
  },
  skill: {
    table: 'resume_skill',
    labelKey: 'name',
    fields: [
      { name: 'name', label: '이름', required: true },
      {
        name: 'line',
        label: '그룹',
        kind: 'number',
        required: true,
        options: SKILL_GROUPS.map((label, i) => ({ value: String(i), label })),
      },
      sortOrder,
    ],
  },
} satisfies Record<string, { table: string; labelKey: string; fields: FieldDef[] }>;

export type ResumeSection = keyof typeof RESUME_SECTIONS;

export const isResumeSection = (s: string): s is ResumeSection => Object.hasOwn(RESUME_SECTIONS, s);
