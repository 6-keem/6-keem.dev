'use client';

// About page parts that render the admin's pending changes (edits, new and
// deleted items). Visitors get the same markup as before, rendered on the
// server; edit controls only show in edit mode.
import { Fragment, useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import { Link2, Plus, X } from 'lucide-react';
import type { Locale } from '@/config/types';
import { localizedKey, type FieldDef } from '@/lib/admin-fields';
import type { ProjectRow } from '@/lib/project';
import { toProject } from '@/lib/project-view';
import { PROFILE_FIELDS, RESUME_SECTIONS } from '@/lib/resume-sections';
import type { ResumeEducation, ResumeProfile, ResumeSkill, ResumeSocial, ResumeWork, ResumeWorkPoint } from '@/lib/resume';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useEditSession } from '@/components/admin/edit-session';
import EditableText from '@/components/admin/EditableText';
import { bySortOrder, ItemTools, useItems, type ListItem } from '@/components/admin/item-tools';
import { SOCIAL_ICONS } from '@/components/about/social-icons';
import { ProjectCard } from '@/components/about/project-card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import * as D from '@/components/ui/dialog';

export const PROFILE_URL = '/api/admin/resume/profile';
const RESUME_URL = '/api/admin/resume';
const PROJECTS_URL = '/api/admin/projects';

const str = (v: unknown) => (v == null ? '' : String(v));

// Text of `key`: editable inline for a saved item, plain for a new one (it has
// no URL to save edits to until it exists).
function Text({ item, fields, field, multiline }: { item: ListItem; fields: FieldDef[]; field: string; multiline?: boolean }) {
  if (item.pending) return str(item.value[field]);
  return <EditableText url={item.url} fields={fields} row={item.row} field={field} multiline={multiline} />;
}

// A resume row: period on the left, content on the right (stacked on phones).
const ROW = 'grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-x-6';
const PERIOD = 'text-sm tabular-nums text-gray-500 sm:pt-0.5';

const removedClass = (item: ListItem) => item.removed && 'opacity-40 line-through';

export function ProfileSummary({ profile, locale }: { profile: ResumeProfile; locale: Locale }) {
  const session = useEditSession();
  const field = localizedKey('summary', locale);
  const markdown = (
    <ReactMarkdown
      components={{
        strong: ({ node, ...props }) => <strong className="text-zinc-700 dark:text-zinc-200" {...props} />,
      }}
    >
      {str(session.read(PROFILE_URL, profile)[field])}
    </ReactMarkdown>
  );
  if (session.chrome) {
    // Edited in place as rendered, so clicking it changes nothing on screen.
    return (
      <EditableText
        url={PROFILE_URL}
        fields={PROFILE_FIELDS}
        row={profile}
        field={field}
        rich
        // Bold typed while editing (<b>) looks like the saved bold.
        className="[&_b]:text-zinc-700 dark:[&_b]:text-zinc-200"
      >
        {markdown}
      </EditableText>
    );
  }
  return markdown;
}

export function ProfileAvatar({ profile, locale }: { profile: ResumeProfile; locale: Locale }) {
  const value = useEditSession().read(PROFILE_URL, profile);
  return (
    <Avatar className="size-28">
      <AvatarImage alt={str(value[localizedKey('name', locale)])} src={str(value.avatar_url) || '/placeholder.svg'} />
      <AvatarFallback>{str(value[localizedKey('initials', locale)])}</AvatarFallback>
    </Avatar>
  );
}

export function SocialLinks({ rows, locale }: { rows: ResumeSocial[]; locale: Locale }) {
  const { fields } = RESUME_SECTIONS.social;
  const items = useItems(`${RESUME_URL}/social`, rows, bySortOrder);
  return items.map((item) => {
    const Icon = SOCIAL_ICONS[str(item.value.icon) as keyof typeof SOCIAL_ICONS] ?? Link2;
    return (
      <Fragment key={item.url}>
        <Button className={cn('size-8 shadow-none bg-transparent', removedClass(item))} variant="outline" size="icon" asChild>
          <a href={str(item.value.url)} target="_blank" rel="noreferrer">
            <Icon className="size-4" />
          </a>
        </Button>
        <ItemTools url={item.url} row={item.row} fields={fields} title={str(item.value.name) || '소셜 링크'} locale={locale} />
      </Fragment>
    );
  });
}

type WorkListProps = {
  works: ResumeWork[];
  points: ResumeWorkPoint[];
  projects: ProjectRow[];
  // Server-rendered project bodies (MDX) by project id.
  bodies: Record<number, ReactNode>;
  pointFields: FieldDef[];
  locale: Locale;
};

export function WorkList({ works, points, projects, bodies, pointFields, locale }: WorkListProps) {
  const session = useEditSession();
  const { fields } = RESUME_SECTIONS.work;
  const workItems = useItems(`${RESUME_URL}/work`, works, bySortOrder);
  const pointItems = useItems(`${RESUME_URL}/work-point`, points, bySortOrder);
  const projectValues = projects.map((row) => session.read(`${PROJECTS_URL}/${row.id}`, row) as ProjectRow);

  const point = (item: ListItem) => {
    const text = str(item.value[localizedKey('text', locale)]);
    if (session.chrome) {
      return (
        <li key={item.url} className={cn('ml-5 text-muted-foreground', removedClass(item))}>
          <Text item={item} fields={pointFields} field={localizedKey('text', locale)} />{' '}
          <ItemTools url={item.url} row={item.row} fields={pointFields} title="세부 항목" locale={locale} />
        </li>
      );
    }
    const project = item.value.project_slug ? projectValues.find((p) => p.slug === item.value.project_slug) : undefined;
    if (!project || !bodies[project.id]) {
      return (
        <li key={item.url} className="ml-5 text-muted-foreground">
          {text}
        </li>
      );
    }
    const view = toProject(project, locale);
    return (
      <D.Dialog key={item.url}>
        <li className="ml-5 text-muted-foreground">
          <D.DialogTrigger className="underline underline-offset-4 hover:text-pink-600">{text}</D.DialogTrigger>
        </li>
        <D.DialogContent className="gap-0 px-0 pb-3">
          <D.DialogTitle className="text-center text-xl">{text}</D.DialogTitle>
          <div className="mt-1 text-center text-sm text-gray-500">
            {view.startMonthString} - {view.endMonthString}
          </div>
          <div className="mt-2 max-h-[60vh] overflow-y-scroll sm:max-h-[70vh]">{bodies[project.id]}</div>
          <D.DialogDescription className="sr-only"></D.DialogDescription>
        </D.DialogContent>
      </D.Dialog>
    );
  };

  return (
    <div className="space-y-8">
      {workItems.map((work) => {
        const workPoints = work.pending ? [] : pointItems.filter((p) => str(p.value.work_id) === str(work.value.id));
        const endDate = str(work.value.end_date);
        return (
          <div key={work.url} className={cn(ROW, removedClass(work))}>
            <div className={PERIOD}>
              <Text item={work} fields={fields} field="start_date" />
              {' - '}
              {session.chrome ? <Text item={work} fields={fields} field="end_date" /> : endDate || 'Present'}
            </div>
            <div className="min-w-0">
              <h3 className="inline-flex items-center gap-x-1 text-lg font-semibold leading-none">
                <a className="hover:underline" href={str(work.value.link)} target="_blank" rel="noreferrer">
                  <Text item={work} fields={fields} field={localizedKey('company', locale)} />
                </a>
                <ItemTools url={work.url} row={work.row} fields={fields} title="경력" locale={locale} />
              </h3>
              <div className="mt-3 text-pretty text-sm text-muted-foreground">
                <Text item={work} fields={fields} field={localizedKey('description', locale)} />
              </div>
              <h4 className="mt-5 border-t pt-4 font-semibold leading-none print:text-[12px]">
                <Text item={work} fields={fields} field={localizedKey('title', locale)} />
              </h4>
              {workPoints.length > 0 && <ul className="mt-4 list-disc space-y-2 text-sm">{workPoints.map(point)}</ul>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function EducationList({ rows, locale }: { rows: ResumeEducation[]; locale: Locale }) {
  const session = useEditSession();
  const { fields } = RESUME_SECTIONS.education;
  const items = useItems(`${RESUME_URL}/education`, rows, bySortOrder);
  return (
    <div className="space-y-6">
      {items.map((item) => (
        <div key={item.url} className={cn(ROW, removedClass(item))}>
          <div className={PERIOD}>
            <Text item={item} fields={fields} field="start_date" />
            {' - '}
            {session.chrome ? <Text item={item} fields={fields} field="end_date" /> : str(item.value.end_date)}
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-semibold leading-none">
              <Text item={item} fields={fields} field={localizedKey('school', locale)} />
              <ItemTools url={item.url} row={item.row} fields={fields} title="학력" locale={locale} className="ml-2" />
            </h3>
            <div className="mt-2 text-pretty text-base text-muted-foreground print:text-[12px]">
              <Text item={item} fields={fields} field={localizedKey('degree', locale)} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const bySkillLine = (a: Record<string, unknown>, b: Record<string, unknown>) =>
  Number(a.line ?? 0) - Number(b.line ?? 0) || bySortOrder(a, b);

export function SkillBadges({ rows, locale }: { rows: ResumeSkill[]; locale: Locale }) {
  const { fields } = RESUME_SECTIONS.skill;
  const items = useItems(`${RESUME_URL}/skill`, rows, bySkillLine);

  // Each line is one row of badges.
  const lines: ListItem[][] = [];
  for (const item of items) {
    const last = lines.at(-1);
    if (last && Number(last[0].value.line ?? 0) === Number(item.value.line ?? 0)) last.push(item);
    else lines.push([item]);
  }

  return (
    <div className="flex flex-col gap-1 mx-auto">
      {lines.map((line) => (
        <div key={String(line[0].value.line)} className="flex m-auto gap-1 flex-wrap">
          {line.map((item) => (
            <Fragment key={item.url}>
              <img className={item.removed ? 'opacity-40' : undefined} alt={str(item.value.name)} src={str(item.value.badge_url)} />
              <ItemTools url={item.url} row={item.row} fields={fields} title={str(item.value.name) || '기술 스택'} locale={locale} />
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  );
}

// Newest first (start_month desc), then id, like the server query.
const byStartMonth = (a: Record<string, unknown>, b: Record<string, unknown>) => {
  const am = str(a.start_month);
  const bm = str(b.start_month);
  if (am !== bm) return am < bm ? 1 : -1;
  return Number(a.id ?? Infinity) - Number(b.id ?? Infinity);
};

type ProjectGridProps = {
  rows: ProjectRow[];
  // Server-rendered project bodies (MDX) by project id.
  bodies: Record<number, ReactNode>;
  fields: FieldDef[];
  locale: Locale;
};

// Tags of a project as chips: a quiet x removes one, "+ tag" adds one. The tags
// are one comma-separated field, so this only stages an edit of that field.
function TagChips({ item, fields, locale }: { item: ListItem; fields: FieldDef[]; locale: Locale }) {
  const session = useEditSession();
  const [adding, setAdding] = useState(false);
  const key = localizedKey('tags', locale);
  const tags = str(item.value[key]).split(',').map((t) => t.trim()).filter(Boolean);
  const write = (next: string[]) => {
    const value = next.join(', ');
    session.setField(item.url, fields, item.row, key, value);
  };
  const add = (text: string) => {
    const tag = text.replace(/,/g, ' ').trim();
    setAdding(false);
    if (tag && !tags.includes(tag)) write([...tags, tag]);
  };
  const chip = 'rounded-full px-2 py-0.5';
  return (
    <>
      {tags.map((tag) => (
        <Badge key={tag} variant="secondary" className={cn(chip, 'gap-0.5 pr-1')}>
          {tag}
          <button
            type="button"
            aria-label={`${tag} 삭제`}
            className="rounded-full text-muted-foreground hover:text-destructive"
            onClick={() => write(tags.filter((t) => t !== tag))}
          >
            <X className="size-3" />
          </button>
        </Badge>
      ))}
      {adding ? (
        <input
          autoFocus
          aria-label="태그 추가"
          className="h-5 w-24 rounded-full border bg-transparent px-2 text-xs outline-none focus:border-foreground"
          onBlur={(e) => add(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') add(e.currentTarget.value);
            if (e.key === 'Escape') setAdding(false);
          }}
        />
      ) : (
        <button type="button" onClick={() => setAdding(true)}>
          <Badge variant="outline" className={cn(chip, 'gap-0.5 border-dashed text-muted-foreground hover:text-foreground')}>
            <Plus className="size-3" /> tag
          </Badge>
        </button>
      )}
    </>
  );
}

export function ProjectGrid({ rows, bodies, fields, locale }: ProjectGridProps) {
  const session = useEditSession();
  const items = useItems(PROJECTS_URL, rows, byStartMonth);
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-3 print:gap-2">
      {items.map((item) => {
        const project = toProject(item.value as ProjectRow, locale);
        if (session.chrome) {
          return (
            <div key={item.url} className={cn('relative', removedClass(item))}>
              <ProjectCard
                project={project}
                title={<Text item={item} fields={fields} field={localizedKey('title', locale)} />}
                desc={<Text item={item} fields={fields} field={localizedKey('description', locale)} />}
                tagChips={item.pending ? undefined : <TagChips item={item} fields={fields} locale={locale} />}
              />
              <ItemTools url={item.url} row={item.row} fields={fields} title="프로젝트" locale={locale} className="absolute right-2 top-2" />
            </div>
          );
        }
        // A new project's body is rendered on the server once it is saved.
        const body = item.pending ? null : bodies[item.row.id as number];
        if (!body) return <ProjectCard key={item.url} project={project} />;
        return (
          <D.Dialog key={item.url}>
            <D.DialogTrigger>
              <ProjectCard project={project} />
            </D.DialogTrigger>
            <D.DialogContent className="gap-0 px-0 pb-3">
              <D.DialogTitle className="text-center text-xl">
                <div className="relative m-auto w-fit">
                  {project.title}
                  {project.link && <div className="absolute -right-3 top-3 size-1 rounded-full bg-green-500" />}
                </div>
              </D.DialogTitle>
              <div className="mt-1 text-center text-sm text-gray-500">
                {project.startMonthString} - {project.endMonthString}
              </div>
              <div className="mt-2 max-h-[60vh] overflow-y-scroll sm:max-h-[70vh]">{body}</div>
              <D.DialogDescription className="sr-only"></D.DialogDescription>
            </D.DialogContent>
          </D.Dialog>
        );
      })}
    </div>
  );
}
