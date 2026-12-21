import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { getProjectRows, getProjectTrash, PROJECT_FIELDS } from '@/lib/project';
import { toProject } from '@/lib/project-view';
import { DATAS, type Locale } from '@/config/types';
import { cn } from '@/lib/utils';
import { ProjectBody } from '@/components/project-detail/project-body';
import { checkPermission } from '@/lib/auth';
import { getResume, getResumeTrash, loc } from '@/lib/resume';
import { RESUME_SECTIONS, type ResumeSection } from '@/lib/resume-sections';
import type { FieldDef } from '@/lib/admin-fields';
import { EditSessionProvider } from '@/components/admin/edit-session';
import { SectionTools } from '@/components/admin/item-tools';
import { EducationList, ProfileHeader, ProfileSummary, ProjectList, SkillList, WorkList } from '@/components/about/resume-items';

type Props = Promise<{ locale: Locale }>;

export function generateStaticParams() {
  return (Object.keys(DATAS) as Locale[]).map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Props }): Promise<Metadata> {
  const { locale } = await params;
  if (!Object.hasOwn(DATAS, locale)) return {};
  const { profile } = await getResume();
  return {
    title: `${loc(profile, 'name', locale)} | ${loc(profile, 'about', locale)}`,
    description: loc(profile, 'summary', locale),
  };
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-14 print:mt-4">
      <h2 className="mb-2 text-lg font-bold print:mb-0">{title}</h2>
      {children}
    </section>
  );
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

  // Project bodies are MDX, rendered here on the server for the dialogs.
  const bodies: Record<number, ReactNode> = Object.fromEntries(
    projectRows.map((row) => [row.id, <ProjectBody key={row.id} project={toProject(row, locale)} />])
  );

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
    <EditSessionProvider isAdmin={isAdmin}>
      <main className="mx-auto w-full max-w-[808px] px-5 py-16 md:px-6 print:max-w-none print:p-12 print:pt-0">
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
          <EducationList rows={resume.education} locale={locale} />
          {sectionTools('education', '학력', { sort_order: resume.education.length })}
        </Section>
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
