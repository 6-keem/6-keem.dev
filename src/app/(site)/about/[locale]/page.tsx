import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProjectRows, getProjectTrash, PROJECT_FIELDS, toProject } from '@/lib/project';
import { DATAS, type Locale } from '@/config/types';
import LanguageSelector from '@/components/about/language-selector';
import ProjectList from '@/components/about/project-list';
import CopyLinkButton from '@/components/common/CopyLinkButton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BadgeCheck, GlobeIcon, Link2, MailIcon } from 'lucide-react';
import * as D from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Section } from '@/components/ui/section';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ProjectBody } from '@/components/project-detail/project-body';
import ReactMarkdown from 'react-markdown';
import { checkPermission } from '@/lib/auth';
import { getResume, getResumeTrash, loc } from '@/lib/resume';
import { PROFILE_FIELDS, RESUME_SECTIONS } from '@/lib/resume-sections';
import type { FieldDef } from '@/lib/admin-fields';
import { SOCIAL_ICONS } from '@/components/about/social-icons';
import AdminItemList from '@/components/admin/AdminItemList';
import EditItemButton from '@/components/admin/EditItemButton';
import { EditSessionProvider } from '@/components/admin/edit-session';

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

  // Skills come sorted by line; each line is one row of badges.
  const skillLines: (typeof resume.skills)[] = [];
  for (const skill of resume.skills) {
    const last = skillLines.at(-1);
    if (last && last[0].line === skill.line) last.push(skill);
    else skillLines.push([skill]);
  }

  const projectList = projectRows.map((row) => toProject(row, locale));

  return (
    <EditSessionProvider isAdmin={isAdmin}>
      <main className="container relative mx-auto scroll-my-12 overflow-auto p-6 sm:p-9 md:p-16 print:p-12 print:pt-0">
        <LanguageSelector className="m-auto mb-5 border-0 sm:hidden print:hidden" />
        <Section className="mx-auto w-full max-w-4xl space-y-16 print:space-y-4">
          <div className="flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
            <div className="flex-1 space-y-1.5 text-center sm:text-start">
              <h1 className="mb-4 text-3xl lg:text-5xl font-bold">{loc(profile, 'about', locale)}</h1>
              <p className="max-w-md text-lg lg:text-2xl text-pretty text-muted-foreground print:text-[12px]">
                {loc(profile, 'name', locale)}
              </p>
              <p className="max-w-md items-center text-pretty text-sm text-muted-foreground">
                <a
                  className="inline-flex text-sm lg:text-md items-center gap-x-1.5 align-baseline leading-none hover:underline"
                  href={loc(profile, 'location', locale)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <GlobeIcon className="size-3" />
                  {loc(profile, 'location', locale)}
                </a>
              </p>
              <div className="flex justify-center items-center gap-1.5 pt-1 m-0 text-sm text-muted-foreground sm:justify-start print:hidden">
                {resume.social.map((social) => {
                  const Icon = SOCIAL_ICONS[social.icon as keyof typeof SOCIAL_ICONS] ?? Link2;
                  return (
                    <Button key={social.id} className="size-8 shadow-none bg-transparent" variant="outline" size="icon" asChild>
                      <a href={social.url} target="_blank" rel="noreferrer">
                        <Icon className="size-4" />
                      </a>
                    </Button>
                  );
                })}
                {profile.email && (
                  <D.Dialog>
                    <D.DialogTrigger>
                      <Button className="size-8 shadow-none p-2 bg-transparent" variant="outline" size="icon" asChild>
                        <MailIcon className="size-4" />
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
              </div>
              <div className="hidden flex-col gap-x-1 text-sm text-muted-foreground print:flex print:text-[12px]">
                {profile.email && (
                  <a href={`mailto:${profile.email}`}>
                    <span className="underline">{profile.email}</span>
                  </a>
                )}
              </div>
            </div>

            <Avatar className="size-28">
              <AvatarImage alt={loc(profile, 'name', locale)} src={profile.avatar_url || '/placeholder.svg'} />
              <AvatarFallback>{loc(profile, 'initials', locale)}</AvatarFallback>
            </Avatar>
          </div>
          {trash && (
            <div className="print:hidden">
              <EditItemButton label="기본 정보 수정" fields={PROFILE_FIELDS} initial={profile} url="/api/admin/resume/profile" />
              <AdminItemList
                title="소셜 링크"
                endpoint="/api/admin/resume/social"
                fields={RESUME_SECTIONS.social.fields}
                labelKey={RESUME_SECTIONS.social.labelKey}
                items={resume.social}
                trash={trash.social}
                newItem={{ sort_order: resume.social.length }}
              />
            </div>
          )}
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
              <ReactMarkdown
                components={{
                  strong: ({ node, ...props }) => <strong className="text-zinc-700 dark:text-zinc-200" {...props} />,
                }}
              >
                {loc(profile, 'summary', locale)}
              </ReactMarkdown>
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
            <div className="space-y-4">
              {resume.work.map((work) => {
                const points = resume.points.filter((p) => p.work_id === work.id);
                return (
                  <Card key={work.id} className="rounded-lg border p-6 text-card-foreground shadow-none">
                    <CardHeader className="mb-3 p-0">
                      <div className="flex flex-col items-start justify-between gap-1 gap-x-2 text-base sm:flex-row sm:items-center">
                        <h3 className="inline-flex items-center justify-center gap-x-1 text-lg font-semibold leading-none">
                          <a className="hover:underline" href={work.link ?? ''} target="_blank" rel="noreferrer">
                            {loc(work, 'company', locale)}
                          </a>
                        </h3>
                        <div className="text-sm tabular-nums text-gray-500">
                          {work.start_date} - {work.end_date ?? 'Present'}
                        </div>
                      </div>
                    </CardHeader>
                    <CardDescription className="text-pretty text-sm">{loc(work, 'description', locale)}</CardDescription>

                    <h4 className="mt-7 font-semibold  leading-none print:text-[12px]">{loc(work, 'title', locale)}</h4>
                    {points.length > 0 && (
                      <ul className="mt-4 list-disc space-y-2 text-sm">
                        {points.map((point) => {
                          const text = loc(point, 'text', locale);
                          if (!point.project_slug) {
                            return (
                              <li key={point.id} className="ml-5 text-muted-foreground">
                                {text}
                              </li>
                            );
                          } else {
                            const project = projectList.find((p) => p.slug === point.project_slug);
                            if (!project)
                              return (
                                <li key={point.id} className="ml-5 text-muted-foreground">
                                  {text}
                                </li>
                              );
                            return (
                              <D.Dialog key={point.id}>
                                <li className="ml-5 text-muted-foreground">
                                  <D.DialogTrigger className="underline underline-offset-4 hover:text-pink-600">{text}</D.DialogTrigger>
                                </li>
                                <D.DialogContent className="gap-0 px-0 pb-3">
                                  <D.DialogTitle className="text-center text-xl">{text}</D.DialogTitle>
                                  <div className="mt-1 text-center text-sm text-gray-500">
                                    {project.startMonthString} - {project.endMonthString}
                                  </div>
                                  <div className="mt-2 max-h-[60vh] overflow-y-scroll sm:max-h-[70vh]">
                                    <ProjectBody project={project} />
                                  </div>
                                  <D.DialogDescription className="sr-only"></D.DialogDescription>
                                </D.DialogContent>
                              </D.Dialog>
                            );
                          }
                        })}
                      </ul>
                    )}
                  </Card>
                );
              })}
            </div>
            {trash && (
              <>
                <AdminItemList
                  title="경력"
                  endpoint="/api/admin/resume/work"
                  fields={RESUME_SECTIONS.work.fields}
                  labelKey={RESUME_SECTIONS.work.labelKey}
                  items={resume.work}
                  trash={trash.work}
                  newItem={{ sort_order: resume.work.length }}
                />
                <AdminItemList
                  title="경력 세부 항목"
                  endpoint="/api/admin/resume/work-point"
                  fields={pointFields}
                  labelKey={RESUME_SECTIONS['work-point'].labelKey}
                  items={resume.points}
                  trash={trash['work-point']}
                  newItem={{ work_id: resume.work[0]?.id, sort_order: resume.points.length }}
                />
              </>
            )}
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
            <div className="space-y-3">
              {resume.education.map((education) => (
                <Card key={education.id} className="shadow-none rounded-lg">
                  <CardHeader className="pb-0">
                    <div className="flex flex-col items-start justify-between gap-1 gap-x-2 text-base sm:flex-row sm:items-center">
                      <h3 className="text-lg font-semibold leading-none">{loc(education, 'school', locale)}</h3>
                      <div className="text-sm tabular-nums text-gray-500">
                        {education.start_date} - {education.end_date ?? ''}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="text-pretty text-muted-foreground mt-2 text-base print:text-[12px]">
                    {loc(education, 'degree', locale)}
                  </CardContent>
                </Card>
              ))}
            </div>
            {trash && (
              <AdminItemList
                title="학력"
                endpoint="/api/admin/resume/education"
                fields={RESUME_SECTIONS.education.fields}
                labelKey={RESUME_SECTIONS.education.labelKey}
                items={resume.education}
                trash={trash.education}
                newItem={{ sort_order: resume.education.length }}
              />
            )}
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
            <div className="flex flex-col gap-1 mx-auto">
              {skillLines.map((line) => (
                <div key={line[0].line} className="flex m-auto gap-1 flex-wrap">
                  {line.map((skill) => (
                    <img key={skill.id} alt={skill.name} src={skill.badge_url} />
                  ))}
                </div>
              ))}
            </div>
            {trash && (
              <AdminItemList
                title="기술 스택"
                endpoint="/api/admin/resume/skill"
                fields={RESUME_SECTIONS.skill.fields}
                labelKey={RESUME_SECTIONS.skill.labelKey}
                items={resume.skills}
                trash={trash.skill}
                newItem={{ line: resume.skills.at(-1)?.line ?? 0, sort_order: resume.skills.length }}
              />
            )}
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
            <ProjectList list={projectList} />
            {projectTrash && (
              <AdminItemList
                title="프로젝트"
                endpoint="/api/admin/projects"
                fields={PROJECT_FIELDS}
                labelKey="title_ko"
                items={projectRows}
                trash={projectTrash}
              />
            )}
          </Section>
        </Section>
      </main>
    </EditSessionProvider>
  );
}
