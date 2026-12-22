import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProjectRows, getProjectTrash, PROJECT_FIELDS } from '@/lib/project';
import { toProject } from '@/lib/project-view';
import { DATAS, type Locale } from '@/config/types';
import { baseDomain, defaultShareImage } from '@/config/const';
import { cn } from '@/lib/utils';
import { ProjectBody } from '@/components/project-detail/project-body';
import { checkPermission } from '@/lib/auth';
import { getResume, getResumeTrash, loc } from '@/lib/resume';
import { PROFILE_FIELDS, PROFILE_URL, RESUME_SECTIONS, type ResumeSection } from '@/lib/resume-sections';
import { LOCALES, type FieldDef } from '@/lib/admin-fields';
import { EditSessionProvider, type SavedItem } from '@/components/admin/edit-session';
import { SectionTools } from '@/components/admin/item-tools';
import {
  CertificationSection,
  EducationList,
  LanguageSection,
  ProfileHeader,
  ProfileSummary,
  ProjectList,
  Section,
  SkillList,
  WorkList,
  type ProjectBodies,
} from '@/components/about/resume-items';

type Props = Promise<{ locale: Locale }>;

// The route segment 'jp' is the language ja.
const HTML_LANG: Record<Locale, string> = { ko: 'ko', en: 'en', jp: 'ja' };

export function generateStaticParams() {
  return (Object.keys(DATAS) as Locale[]).map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Props }): Promise<Metadata> {
  const { locale } = await params;
  if (!Object.hasOwn(DATAS, locale)) return {};
  const { profile } = await getResume();
  const title = `${loc(profile, 'name', locale)} | ${loc(profile, 'about', locale)}`;
  // The summary is Markdown; the description is plain text.
  const description = loc(profile, 'summary', locale)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
  const url = `${baseDomain}/about/${locale}`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(
          (Object.keys(DATAS) as Locale[]).map((l) => [HTML_LANG[l], `${baseDomain}/about/${l}`])
        ),
        'x-default': `${baseDomain}/about/ko`,
      },
    },
    openGraph: { title, description, url, images: [defaultShareImage], type: 'profile', locale: HTML_LANG[locale] },
    twitter: { title, description, images: [defaultShareImage] },
  };
}

export default async function AboutPage({ params }: { params: Props }) {
  const { locale } = await params;
  if (!Object.hasOwn(DATAS, locale)) notFound();

  const isAdmin = await checkPermission();
  const [resume, trash, projectRows, projectTrash] = await Promise.all([
    getResume(),
    isAdmin ? getResumeTrash() : null,
    getProjectRows(),
    isAdmin ? getProjectTrash() : null,
  ]);
  const { profile } = resume;

  // The work-point form picks its parent work from the current list.
  const pointFields: FieldDef[] = RESUME_SECTIONS['work-point'].fields.map((f) =>
    f.name === 'work_id' ? { ...f, options: resume.work.map((w) => ({ value: String(w.id), label: w.company_ko })) } : f
  );

  // The award form picks its school the same way.
  const awardFields: FieldDef[] = RESUME_SECTIONS['education-award'].fields.map((f) =>
    f.name === 'education_id' ? { ...f, options: resume.education.map((e) => ({ value: String(e.id), label: e.school_ko })) } : f
  );

  // Project bodies are MDX, rendered here on the server for the dialogs. The
  // admin can switch the language without leaving the page, so gets all of them.
  const bodies: ProjectBodies = Object.fromEntries(
    (isAdmin ? LOCALES : [locale]).map((l) => [
      l,
      Object.fromEntries(projectRows.map((row) => [row.id, <ProjectBody key={row.id} project={toProject(row, l)} />])),
    ])
  );

  // Every saved item, for the editor's count of blanks per language.
  const resumeItems = (section: ResumeSection, name: string, rows: { id: number }[]): SavedItem[] =>
    rows.map((row) => ({ url: `/api/admin/resume/${section}/${row.id}`, fields: RESUME_SECTIONS[section].fields, row, name }));
  const saved: SavedItem[] = isAdmin
    ? [
        { url: PROFILE_URL, fields: PROFILE_FIELDS, row: profile, name: '기본 정보' },
        ...resumeItems('work', '경력', resume.work),
        ...resumeItems('work-point', '경력 세부 항목', resume.points),
        ...resumeItems('education', '학력', resume.education),
        ...resumeItems('education-award', '수상', resume.awards),
        ...resumeItems('certification', '자격증', resume.certifications),
        ...resumeItems('language', '언어', resume.languages),
        ...projectRows.map((row) => ({ url: `/api/admin/projects/${row.id}`, fields: PROJECT_FIELDS, row, name: '프로젝트' })),
      ]
    : [];

  // Edit-mode add/trash buttons of a resume list (admins only).
  const sectionTools = (
    section: ResumeSection,
    title: string,
    initial: Record<string, unknown>,
    { fields, className }: { fields?: FieldDef[]; className?: string } = {}
  ) =>
    trash && (
      <SectionTools
        title={title}
        endpoint={`/api/admin/resume/${section}`}
        fields={fields ?? RESUME_SECTIONS[section].fields}
        labelKey={RESUME_SECTIONS[section].labelKey}
        trash={trash[section]}
        initial={initial}
        className={className}
      />
    );

  return (
    <EditSessionProvider isAdmin={isAdmin} locale={locale} saved={saved}>
      <main lang={HTML_LANG[locale]} className="mx-auto w-full max-w-[808px] px-5 py-16 md:px-6 print:max-w-none print:p-12 print:pt-0">
        <ProfileHeader profile={profile} socials={resume.social} locale={locale}>
          {sectionTools('social', '링크', { sort_order: resume.social.length }, { className: 'mt-0' })}
        </ProfileHeader>
        <Section title="About Me">
          <div className={cn('text-base/7 text-muted-foreground [&_p+p]:mt-4 print:text-[12px]', DATAS[locale].aboutClassName)}>
            <ProfileSummary profile={profile} locale={locale} />
          </div>
        </Section>
        <Section title="Work Experience">
          <WorkList
            works={resume.work}
            points={resume.points}
            projects={projectRows}
            bodies={bodies}
            pointFields={pointFields}
            locale={locale}
          />
          {/* Both add rows share one line. */}
          <div className="flex flex-wrap gap-x-2 empty:hidden">
            {sectionTools('work', '경력', { sort_order: resume.work.length })}
            {sectionTools(
              'work-point',
              '경력 세부 항목',
              { work_id: resume.work[0]?.id, sort_order: resume.points.length },
              { fields: pointFields }
            )}
          </div>
        </Section>
        <Section title="Education">
          <EducationList rows={resume.education} awards={resume.awards} awardFields={awardFields} locale={locale} />
          <div className="flex flex-wrap gap-x-2 empty:hidden">
            {sectionTools('education', '학력', { sort_order: resume.education.length })}
            {sectionTools(
              'education-award',
              '수상',
              { education_id: resume.education[0]?.id, sort_order: resume.awards.length },
              { fields: awardFields }
            )}
          </div>
        </Section>
        <CertificationSection rows={resume.certifications} locale={locale}>
          {sectionTools('certification', '자격증', { sort_order: resume.certifications.length })}
        </CertificationSection>
        <LanguageSection rows={resume.languages} locale={locale}>
          {sectionTools('language', '언어', { sort_order: resume.languages.length })}
        </LanguageSection>
        <Section title="Tech Stack">
          <SkillList rows={resume.skills} locale={locale} />
          {sectionTools('skill', '기술 스택', {
            line: resume.skills.at(-1)?.line ?? 0,
            sort_order: resume.skills.length,
          })}
        </Section>
        <Section title="Project">
          <ProjectList rows={projectRows} bodies={bodies} fields={PROJECT_FIELDS} locale={locale} />
          {projectTrash && (
            <SectionTools
              title="프로젝트"
              endpoint="/api/admin/projects"
              fields={PROJECT_FIELDS}
              labelKey="title_ko"
              trash={projectTrash}
            />
          )}
        </Section>
      </main>
    </EditSessionProvider>
  );
}
