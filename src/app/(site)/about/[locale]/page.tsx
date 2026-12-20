import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { getProjectRows, getProjectTrash, PROJECT_FIELDS } from '@/lib/project';
import { toProject } from '@/lib/project-view';
import { DATAS, type Locale } from '@/config/types';
import CopyLinkButton from '@/components/common/CopyLinkButton';
import { MailIcon } from 'lucide-react';
import * as D from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Section } from '@/components/ui/section';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ProjectBody } from '@/components/project-detail/project-body';
import { checkPermission } from '@/lib/auth';
import { getResume, getResumeTrash, loc } from '@/lib/resume';
import { PROFILE_FIELDS, RESUME_SECTIONS, type ResumeSection } from '@/lib/resume-sections';
import { localizedKey, type FieldDef } from '@/lib/admin-fields';
import { EditSessionProvider } from '@/components/admin/edit-session';
import EditableText from '@/components/admin/EditableText';
import { ItemTools, SectionTools } from '@/components/admin/item-tools';
import {
  EducationList,
  LINK_PILL,
  ProfileAvatar,
  PROFILE_URL,
  ProfileSummary,
  ProjectGrid,
  SkillBadges,
  SocialLinks,
  WorkList,
} from '@/components/about/resume-items';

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

  const profileText = (name: string) => (
    <EditableText url={PROFILE_URL} fields={PROFILE_FIELDS} row={profile} field={localizedKey(name, locale)} />
  );

  // Edit-mode add/trash buttons of a resume list (admins only).
  const sectionTools = (section: ResumeSection, title: string, initial: Record<string, unknown>, fields?: FieldDef[]) =>
    trash && (
      <SectionTools
        title={title}
        endpoint={`/api/admin/resume/${section}`}
        fields={fields ?? RESUME_SECTIONS[section].fields}
        labelKey={RESUME_SECTIONS[section].labelKey}
        trash={trash[section]}
        initial={initial}
      />
    );

  return (
    <EditSessionProvider isAdmin={isAdmin}>
      <main className="container relative mx-auto scroll-my-12 overflow-auto p-6 sm:p-9 md:p-16 print:p-12 print:pt-0">
        <Section className="mx-auto w-full max-w-4xl space-y-16 print:space-y-4">
          {/* One centred column: photo, title, "name · location", then the links as named pills. */}
          <div className="flex flex-col items-center gap-5 text-center">
            <ProfileAvatar profile={profile} locale={locale} />
            <div className="w-full">
              <h1 className="mb-2.5 text-4xl font-bold">
                {profileText('about')}
                <ItemTools
                  url={PROFILE_URL}
                  row={profile}
                  fields={PROFILE_FIELDS}
                  title="기본 정보"
                  locale={locale}
                  removable={false}
                  className="ml-2"
                />
              </h1>
              <p className="text-[15px] leading-6 text-pretty text-muted-foreground print:text-[12px]">
                {profileText('name')}
                <span aria-hidden className="mx-2.5">
                  ·
                </span>
                <a className="hover:underline" href={loc(profile, 'location', locale)} target="_blank" rel="noreferrer">
                  {profileText('location')}
                </a>
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-4 print:hidden">
                <SocialLinks rows={resume.social} locale={locale} />
                {profile.email && (
                  <D.Dialog>
                    <D.DialogTrigger asChild>
                      <Button variant="outline" className={LINK_PILL}>
                        <MailIcon className="size-4" />
                        {locale === 'ko' ? '이메일' : 'Email'}
                      </Button>
                    </D.DialogTrigger>
                    <D.DialogContent className="max-w-[300px]">
                      <D.DialogHeader>
                        <D.DialogTitle className="p-0">Email Address</D.DialogTitle>
                        <D.DialogDescription></D.DialogDescription>
                      </D.DialogHeader>
                      <div className="flex items-center space-x-2">
                        <div className="grid flex-1 gap-2">
                          <label htmlFor="link" className="sr-only">
                            Link
                          </label>
                          <Input id="link" defaultValue={profile.email} readOnly />
                        </div>
                        <CopyLinkButton variant="default" url={profile.email} className="p-3" />
                      </div>
                    </D.DialogContent>
                  </D.Dialog>
                )}
                {trash && (
                  // Inside the link row: the add and trash buttons line up with the 36px pills.
                  <SectionTools
                    title="링크"
                    endpoint="/api/admin/resume/social"
                    fields={RESUME_SECTIONS.social.fields}
                    labelKey={RESUME_SECTIONS.social.labelKey}
                    trash={trash.social}
                    initial={{ sort_order: resume.social.length }}
                    className="contents [&>button]:h-9 [&>button]:px-3.5"
                  />
                )}
              </div>
              <div className="hidden flex-col gap-x-1 text-sm text-muted-foreground print:flex print:text-[12px]">
                {profile.email && (
                  <a href={`mailto:${profile.email}`}>
                    <span className="underline">{profile.email}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
          <Section>
            <div className="flex mx-auto">
              <Badge
                variant={'outline'}
                className="py-1.5 mb-4 px-4 text-sm rounded-full bg-zinc-100 border-zinc-300 text-zinc-600 dark:text-white dark:bg-zinc-900 dark:border-zinc-700"
              >
                about me
              </Badge>
            </div>
            <div
              className={cn(
                'mx-auto flex text-center text-pretty leading-8 text-muted-foreground print:text-[12px]',
                DATAS[locale].aboutClassName
              )}
            >
              <ProfileSummary profile={profile} locale={locale} />
            </div>
          </Section>
          <Section>
            <div className="flex">
              <Badge
                variant={'outline'}
                className="py-1.5 px-4 mb-4 text-sm rounded-full bg-zinc-100 border-zinc-300 text-zinc-600 dark:text-white dark:bg-zinc-900 dark:border-zinc-700"
              >
                Work Experience
              </Badge>
            </div>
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
                pointFields
              )}
            </div>
          </Section>
          <Section>
            <div className="flex">
              <Badge
                variant={'outline'}
                className="py-1.5 px-4 mb-4 text-sm rounded-full bg-zinc-100 border-zinc-300 text-zinc-600 dark:text-white dark:bg-zinc-900 dark:border-zinc-700"
              >
                Education
              </Badge>
            </div>
            <EducationList rows={resume.education} locale={locale} />
            {sectionTools('education', '학력', { sort_order: resume.education.length })}
          </Section>
          <Section>
            <div className="flex mx-auto">
              <Badge
                variant={'outline'}
                className="py-1.5 px-4 mb-4 text-sm rounded-full bg-zinc-100 border-zinc-300 text-zinc-600 dark:text-white dark:bg-zinc-900 dark:border-zinc-700"
              >
                Tech Stack
              </Badge>
            </div>
            <SkillBadges rows={resume.skills} locale={locale} />
            {sectionTools('skill', '기술 스택', {
              line: resume.skills.at(-1)?.line ?? 0,
              sort_order: resume.skills.length,
            })}
          </Section>

          <Section className="print-force-new-page scroll-mb-16">
            <div className="flex mx-auto">
              <Badge
                variant={'outline'}
                className="py-1.5 px-4 mb-4 text-sm rounded-full bg-zinc-100 border-zinc-300 text-zinc-600 dark:text-white dark:bg-zinc-900 dark:border-zinc-700"
              >
                Project
              </Badge>
            </div>
            <ProjectGrid rows={projectRows} bodies={bodies} fields={PROJECT_FIELDS} locale={locale} />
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
        </Section>
      </main>
    </EditSessionProvider>
  );
}
