'use client';

// About page parts that render the admin's pending changes (edits, new and
// deleted items). Visitors get the same markup, rendered on the server; edit
// controls only show in edit mode.
import { useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import ReactMarkdown from 'react-markdown';
import { GlobeIcon, Link2, MailIcon, Plus } from 'lucide-react';
import type { Locale } from '@/config/types';
import { LOCALES, localizedKey, toFormValues, type FieldDef } from '@/lib/admin-fields';
import type { ProjectRow } from '@/lib/project';
import { month, presentLang, toProject } from '@/lib/project-view';
import { EMPLOYMENT_TYPES, LANGUAGE_LEVELS, PROFILE_FIELDS, PROFILE_URL, RESUME_SECTIONS, SKILL_GROUPS } from '@/lib/resume-sections';
import type {
  ResumeAward,
  ResumeCertification,
  ResumeEducation,
  ResumeLanguage,
  ResumeProfile,
  ResumeSkill,
  ResumeSocial,
  ResumeWork,
  ResumeWorkPoint,
} from '@/lib/resume';
import { cn } from '@/lib/utils';
import AddItemDialog from '@/components/admin/AddItemDialog';
import { openField, useEditSession } from '@/components/admin/edit-session';
import EditableText, { isComposing } from '@/components/admin/EditableText';
import { bySortOrder, ItemTools, RemoveButton, useItems, type ListItem } from '@/components/admin/item-tools';
import { SortableList } from '@/components/admin/sortable';
import { SOCIAL_ICONS } from '@/components/about/social-icons';
import CopyLinkButton from '@/components/common/CopyLinkButton';
import { optimizedUrl } from '@/lib/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import * as D from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const RESUME_URL = '/api/admin/resume';
const PROJECTS_URL = '/api/admin/projects';

const TEXT = {
  ko: { email: '이메일', link: '링크', more: '더 보기', gpa: '학점', award: '수상' },
  en: { email: 'Email', link: 'Link', more: 'More', gpa: 'GPA', award: 'Award' },
  jp: { email: 'メール', link: 'リンク', more: 'もっと見る', gpa: 'GPA', award: '受賞' },
} satisfies Record<Locale, Record<string, string>>;

const str = (v: unknown) => (v == null ? '' : String(v));

// The language to show: the one being edited, or the page's.
const useLocale = (pageLocale: Locale) => useEditSession().locale ?? pageLocale;

// Server-rendered project bodies (MDX) by language and project id: only the
// page's language for visitors, every language for the admin.
export type ProjectBodies = Partial<Record<Locale, Record<number, ReactNode>>>;

type TextProps = {
  item: ListItem;
  fields: FieldDef[];
  field: string;
  placeholder?: string;
  onEnter?: () => void;
  onEmpty?: () => void;
  className?: string;
  // Shown in place of the raw value (e.g. a formatted month).
  children?: ReactNode;
};

// Text of `key`, editable in place.
function Text({ item, fields, field, children, ...props }: TextProps) {
  return (
    <EditableText url={item.url} fields={fields} row={item.row} field={field} quiet {...props}>
      {children}
    </EditableText>
  );
}

// A row: period (or group) on the left, content on the right; stacked when
// both do not fit.
const ROW = 'flex flex-wrap items-start gap-x-4 gap-y-1 py-3 print:break-inside-avoid print:py-1';
const LABEL = 'w-42 flex-none text-[13px] leading-6 tabular-nums text-muted-foreground';
const CONTENT = 'min-w-0 flex-[1_1_260px]';
// Edit mode: an item's fields with its x on the right.
const ITEM = 'group/item flex items-start gap-6';
const TITLE = 'text-base font-semibold';
const BODY = 'text-sm leading-[22px] text-muted-foreground';
const DOTS = 'flex flex-wrap gap-x-2 gap-y-0.5 text-sm leading-6 text-muted-foreground';
const CHIP = 'inline-flex h-8 items-center rounded-full bg-secondary pl-3 pr-1 text-xs text-secondary-foreground';
const ADD_CHIP = 'h-8 gap-1 rounded-full border-0 bg-secondary px-3 text-xs font-normal shadow-none [&_svg]:size-3';
const PILL =
  'inline-flex h-[38px] items-center gap-2 rounded-full border bg-background px-4 text-sm font-semibold text-foreground [&_svg]:shrink-0';

const removedClass = (item: ListItem) => item.removed && 'line-through opacity-40';

// Words separated by middle dots.
function Dots({ items }: { items: string[] }) {
  return (
    <div className={DOTS}>
      {items.map((text, i) => (
        <span key={i} className="contents">
          {i > 0 && <span aria-hidden>·</span>}
          <span>{text}</span>
        </span>
      ))}
    </div>
  );
}

type PeriodProps = {
  item: ListItem;
  fields: FieldDef[];
  start: string;
  end: string;
  locale: Locale;
  format?: (value: string) => string;
};

// A date field has a fixed width (its box reaches 8px past it on each side), so
// typing never moves the row, and the static "-" between two fields sits clear
// of both boxes.
const DATE = 'inline-block !w-[86px] whitespace-nowrap align-top';

// "start - end" of an item; no end means it is ongoing.
function Period({ item, fields, start, end, locale, format = (v) => v }: PeriodProps) {
  const session = useEditSession();
  const present = presentLang[locale];
  const from = format(str(item.value[start]));
  const to = str(item.value[end]) ? format(str(item.value[end])) : present;
  if (!session.chrome) {
    return (
      <div className={LABEL}>
        {from} - {to}
      </div>
    );
  }
  return (
    <div className={LABEL}>
      <Text item={item} fields={fields} field={start} className={DATE}>
        {from}
      </Text>
      <span aria-hidden className="inline-block w-7 py-1.5 text-center align-top">
        -
      </span>
      <Text item={item} fields={fields} field={end} placeholder={present} className={cn(DATE, 'opacity-100')}>
        {to}
      </Text>
    </div>
  );
}

// Edit mode: the item's link as a labelled line under its text.
function LinkField({ item, fields, className }: { item: ListItem; fields: FieldDef[]; className?: string }) {
  return (
    <div className={cn('mt-1 flex items-start gap-2 text-[13px] text-muted-foreground', className)}>
      <span className="w-10 flex-none py-1.5">링크</span>
      <div className="min-w-0 flex-1">
        <Text item={item} fields={fields} field="link" placeholder="주소 추가" className="break-all">
          <span className="block truncate text-foreground">{str(item.value.link)}</span>
        </Text>
      </div>
    </div>
  );
}

// Adds lines to a list of one-line items (work points, awards) in place: the
// new line opens empty, and is dropped again if it is left empty.
function useLines(section: 'work-point' | 'education-award', fields: FieldDef[], name: string, locale: Locale) {
  const session = useEditSession();
  const key = localizedKey('text', locale);
  // `after`: the line to add below. Lines with the same order keep the order
  // they were added in.
  const add = (parent: Record<string, unknown>, after?: ListItem) => {
    let id = '';
    // Rendered at once, so that the focus stays in the tap that asked for it
    // (phones only open the keyboard then).
    flushSync(() => {
      const sort_order = after ? str(after.value.sort_order) : '0';
      id = session.create(`${RESUME_URL}/${section}`, fields, { ...toFormValues(fields, parent), sort_order }, name);
    });
    openField(id, key);
  };
  // Props of a line's text.
  const line = (item: ListItem, parent: Record<string, unknown>) => ({
    onEnter: () => add(parent, item),
    onEmpty: () => {
      const blank = !fields.some((f) => f.localized && LOCALES.some((l) => str(item.value[localizedKey(f.name, l)]).trim()));
      if (item.pending && blank) session.setRemoved(item.url, true);
    },
  });
  return { key, add, line };
}

// Quiet text button that ends such a list.
function AddLine({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      className="-mx-2 block min-h-8 rounded-sm px-2 py-1.5 text-left text-sm text-muted-foreground opacity-55 outline-foreground hover:bg-secondary hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-1 print:hidden"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function ProfileHeader({
  profile,
  socials,
  locale: pageLocale,
  children,
}: {
  profile: ResumeProfile;
  socials: ResumeSocial[];
  locale: Locale;
  // Edit-mode buttons that end the link row.
  children?: ReactNode;
}) {
  const session = useEditSession();
  const locale = useLocale(pageLocale);
  const value = session.read(PROFILE_URL, profile);
  const text = (name: string) => str(value[localizedKey(name, locale)]);
  const field = (name: string, className?: string) => (
    <EditableText url={PROFILE_URL} fields={PROFILE_FIELDS} row={profile} field={localizedKey(name, locale)} quiet className={className} />
  );

  return (
    <>
      <Avatar className="size-28">
        <AvatarImage alt={text('name')} src={optimizedUrl(str(value.avatar_url) || '/placeholder.svg', 112)} />
        <AvatarFallback>{text('initials')}</AvatarFallback>
      </Avatar>
      <div className="mt-5 flex items-center gap-3">
        <h1 className="min-w-0 text-4xl/[44px] font-bold">{field('about', 'py-0.5')}</h1>
        <ItemTools url={PROFILE_URL} row={profile} fields={PROFILE_FIELDS} title="기본 정보" locale={locale} removable={false} />
      </div>
      {session.chrome ? (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 text-sm text-muted-foreground">
          <div className="w-30">{field('name')}</div>
          <div className="flex min-w-0 flex-[1_1_200px] items-center gap-2.5">
            <GlobeIcon className="size-4 flex-none" />
            <div className="min-w-0 flex-1">{field('location')}</div>
          </div>
        </div>
      ) : (
        <p className="mt-2.5 flex flex-wrap items-center gap-x-2.5 text-sm/6 text-muted-foreground">
          <span>{text('name')}</span>
          <span aria-hidden>·</span>
          {value.location_link ? (
            <a className="hover:underline" href={str(value.location_link)} target="_blank" rel="noreferrer">
              {text('location')}
            </a>
          ) : (
            <span>{text('location')}</span>
          )}
        </p>
      )}
      <div className={cn('flex flex-wrap items-center gap-2 print:hidden', session.chrome ? 'mt-2' : 'mt-4')}>
        <SocialLinks rows={socials} locale={locale} />
        <EmailLink profile={profile} locale={locale} />
        {children}
      </div>
      {str(value.email) && (
        <a className="hidden text-[12px] text-muted-foreground underline print:block" href={`mailto:${value.email}`}>
          {str(value.email)}
        </a>
      )}
    </>
  );
}

function SocialLinks({ rows, locale }: { rows: ResumeSocial[]; locale: Locale }) {
  const session = useEditSession();
  const { fields } = RESUME_SECTIONS.social;
  const items = useItems(`${RESUME_URL}/social`, rows, bySortOrder);
  return items.map((item) => {
    const Icon = SOCIAL_ICONS[str(item.value.icon) as keyof typeof SOCIAL_ICONS] ?? Link2;
    const name = str(item.value.name);
    if (session.chrome) {
      return (
        <span key={item.url} className={cn(PILL, 'pr-2', removedClass(item))}>
          <Icon className="size-4" />
          <ItemTools url={item.url} row={item.row} fields={fields} title={name} label={name} locale={locale} />
        </span>
      );
    }
    return (
      <a key={item.url} className={cn(PILL, 'hover:bg-accent')} href={str(item.value.url)} target="_blank" rel="noreferrer">
        <Icon className="size-4" />
        {name}
      </a>
    );
  });
}

// Email pill: opens the address in a dialog. In edit mode the x clears it; the
// address itself is edited in the basic info sheet.
function EmailLink({ profile, locale }: { profile: ResumeProfile; locale: Locale }) {
  const session = useEditSession();
  const email = str(session.read(PROFILE_URL, profile).email);
  const label = TEXT[locale].email;
  const content = (
    <>
      <MailIcon className="size-4" />
      {label}
    </>
  );
  if (session.chrome && (email || profile.email)) {
    return (
      <span className={cn(PILL, 'gap-1 pr-2', !email && 'line-through opacity-40')}>
        <span className="inline-flex items-center gap-2">{content}</span>
        <RemoveButton
          label={label}
          removed={!email}
          onClick={() => session.setField(PROFILE_URL, PROFILE_FIELDS, profile, 'email', email ? '' : str(profile.email))}
        />
      </span>
    );
  }
  if (!email) return null;
  return (
    <D.Dialog>
      <D.DialogTrigger className={cn(PILL, 'hover:bg-accent')}>{content}</D.DialogTrigger>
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
            <Input id="link" defaultValue={email} readOnly />
          </div>
          <CopyLinkButton variant="default" url={email} className="p-3" />
        </div>
      </D.DialogContent>
    </D.Dialog>
  );
}

export function ProfileSummary({ profile, locale: pageLocale }: { profile: ResumeProfile; locale: Locale }) {
  const locale = useLocale(pageLocale);
  const session = useEditSession();
  const field = localizedKey('summary', locale);
  const markdown = (
    <ReactMarkdown
      components={{
        strong: ({ node, ...props }) => <strong className="font-semibold text-foreground" {...props} />,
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
        quiet
        // Bold typed while editing (<b>) looks like the saved bold.
        className="[&_b]:font-semibold [&_b]:text-foreground"
      >
        {markdown}
      </EditableText>
    );
  }
  return markdown;
}

const NO_PROJECT = '__none__';

// The project a work point links to (its text opens the project in a dialog):
// a dropdown of the projects, staged like any other edit.
function PointProject({ item, fields, projects, locale }: { item: ListItem; fields: FieldDef[]; projects: ProjectRow[]; locale: Locale }) {
  const session = useEditSession();
  const slug = str(item.value.project_slug);
  const known = !slug || projects.some((p) => p.slug === slug);
  return (
    <Select
      value={slug || NO_PROJECT}
      onValueChange={(v) => session.setField(item.url, fields, item.row, 'project_slug', v === NO_PROJECT ? '' : v)}
    >
      <SelectTrigger
        aria-label="연결된 프로젝트"
        className={cn(
          '-mx-2 mt-0.5 h-7 w-auto max-w-full gap-2 rounded-sm border-0 bg-transparent px-2 text-xs shadow-none hover:bg-secondary',
          slug !== str(item.row.project_slug) && 'ring-1 ring-amber-500'
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NO_PROJECT}>프로젝트 없음</SelectItem>
        {!known && <SelectItem value={slug}>{slug}</SelectItem>}
        {projects.map((p) => (
          <SelectItem key={p.id} value={p.slug}>
            {toProject(p, locale).title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type WorkListProps = {
  works: ResumeWork[];
  points: ResumeWorkPoint[];
  projects: ProjectRow[];
  bodies: ProjectBodies;
  pointFields: FieldDef[];
  locale: Locale;
};

export function WorkList({ works, points, projects, bodies, pointFields, locale: pageLocale }: WorkListProps) {
  const locale = useLocale(pageLocale);
  const session = useEditSession();
  const { fields } = RESUME_SECTIONS.work;
  const workItems = useItems(`${RESUME_URL}/work`, works, bySortOrder);
  const pointItems = useItems(`${RESUME_URL}/work-point`, points, bySortOrder);
  const projectValues = projects.map((row) => session.read(`${PROJECTS_URL}/${row.id}`, row) as ProjectRow);

  const lines = useLines('work-point', pointFields, '경력 세부 항목', locale);

  const point = (item: ListItem) => {
    const text = str(item.value[localizedKey('text', locale)]);
    if (session.chrome) {
      return (
        <>
          <div className="min-w-0 flex-1">
            <Text item={item} fields={pointFields} field={lines.key} {...lines.line(item, { work_id: item.value.work_id })} />
            <PointProject item={item} fields={pointFields} projects={projectValues} locale={locale} />
          </div>
          <ItemTools
            url={item.url}
            row={item.row}
            fields={pointFields}
            title="세부 항목"
            locale={locale}
            pencil={false}
            className="mt-1.5"
          />
        </>
      );
    }
    const project = item.value.project_slug ? projectValues.find((p) => p.slug === item.value.project_slug) : undefined;
    if (!project || !bodies[locale]?.[project.id]) return text;
    return (
      <ProjectDialog project={project} title={text} body={bodies[locale]?.[project.id]} locale={locale}>
        <D.DialogTrigger className="text-left underline underline-offset-4 hover:text-foreground">{text}</D.DialogTrigger>
      </ProjectDialog>
    );
  };

  const workRow = (work: ListItem) => {
    const workPoints = work.pending ? [] : pointItems.filter((p) => str(p.value.work_id) === str(work.value.id));
    const company = <Text item={work} fields={fields} field={localizedKey('company', locale)} />;
    return (
      <>
        <Period item={work} fields={fields} start="start_date" end="end_date" locale={locale} />
        <div className={CONTENT}>
          <div className={ITEM}>
            <div className="min-w-0 flex-1">
              <h3 className={TITLE}>
                {work.value.link && !session.chrome ? (
                  <a className="hover:underline" href={str(work.value.link)} target="_blank" rel="noreferrer">
                    {company}
                  </a>
                ) : (
                  company
                )}
              </h3>
              <div className={BODY}>
                <Text item={work} fields={fields} field={localizedKey('description', locale)} />
              </div>
              <h4 className={cn('text-sm/[22px] font-semibold', session.chrome ? 'mt-2' : 'mt-3')}>
                <Text item={work} fields={fields} field={localizedKey('title', locale)} />
                <EmploymentTypeText item={work} fields={fields} locale={locale} />
              </h4>
            </div>
            <ItemTools url={work.url} row={work.row} fields={fields} title="경력" locale={locale} pencil={false} className="mt-2" />
          </div>
          {workPoints.length > 0 && (
            <SortableList
              as="ul"
              itemAs="li"
              items={workPoints}
              fields={pointFields}
              className={cn(BODY, !session.chrome && 'mt-0.5 space-y-0.5')}
              itemClassName={(p) => session.chrome && cn(ITEM, removedClass(p))}
            >
              {point}
            </SortableList>
          )}
          {session.chrome && !work.pending && (
            <AddLine onClick={() => lines.add({ work_id: work.value.id }, workPoints.at(-1))}>+ 항목 추가</AddLine>
          )}
          {session.chrome && <LinkField item={work} fields={fields} className="mr-11" />}
        </div>
      </>
    );
  };

  return (
    <SortableList items={workItems} fields={fields} itemClassName={(work) => cn(ROW, removedClass(work))}>
      {workRow}
    </SortableList>
  );
}

type EducationListProps = {
  rows: ResumeEducation[];
  awards: ResumeAward[];
  awardFields: FieldDef[];
  locale: Locale;
};

export function EducationList({ rows, awards, awardFields, locale: pageLocale }: EducationListProps) {
  const session = useEditSession();
  const locale = useLocale(pageLocale);
  const text = TEXT[locale];
  const { fields } = RESUME_SECTIONS.education;
  const items = useItems(`${RESUME_URL}/education`, rows, bySortOrder);
  const awardItems = useItems(`${RESUME_URL}/education-award`, awards, bySortOrder);
  const lines = useLines('education-award', awardFields, '수상', locale);

  const gpa = (item: ListItem) => {
    const value = str(item.value.gpa);
    if (!session.chrome) return value && `${text.gpa} ${value}`;
    return (
      <div className={ITEM}>
        <div className="min-w-0 flex-1">
          <Text item={item} fields={fields} field="gpa" placeholder="학점 추가">
            {text.gpa} {value}
          </Text>
        </div>
        {value && (
          <span className="mt-1.5 inline-flex">
            <RemoveButton label="학점" onClick={() => session.setField(item.url, fields, item.row, 'gpa', '')} />
          </span>
        )}
      </div>
    );
  };

  const award = (item: ListItem) => {
    if (!session.chrome) {
      return (
        <>
          {text.award} · {str(item.value[lines.key])}
        </>
      );
    }
    return (
      <>
        <div className="min-w-0 flex-1">
          <Text item={item} fields={awardFields} field={lines.key} {...lines.line(item, { education_id: item.value.education_id })}>
            {text.award} · {str(item.value[lines.key])}
          </Text>
        </div>
        <ItemTools url={item.url} row={item.row} fields={awardFields} title="수상" locale={locale} pencil={false} className="mt-1.5" />
      </>
    );
  };

  const educationRow = (item: ListItem) => {
    const itemAwards = item.pending ? [] : awardItems.filter((a) => str(a.value.education_id) === str(item.value.id));
    return (
      <>
        <Period item={item} fields={fields} start="start_date" end="end_date" locale={locale} />
        <div className={CONTENT}>
          <div className={ITEM}>
            <div className="min-w-0 flex-1">
              <h3 className={TITLE}>
                <Text item={item} fields={fields} field={localizedKey('school', locale)} />
              </h3>
              <div className={BODY}>
                <Text item={item} fields={fields} field={localizedKey('degree', locale)} />
              </div>
            </div>
            <ItemTools url={item.url} row={item.row} fields={fields} title="학력" locale={locale} pencil={false} className="mt-2" />
          </div>
          <div className={BODY}>
            {gpa(item)}
            {itemAwards.length > 0 && (
              <SortableList
                as="ul"
                itemAs="li"
                items={itemAwards}
                fields={awardFields}
                itemClassName={(a) => session.chrome && cn(ITEM, removedClass(a))}
              >
                {award}
              </SortableList>
            )}
            {session.chrome && !item.pending && (
              <AddLine onClick={() => lines.add({ education_id: item.value.id }, itemAwards.at(-1))}>수상 추가</AddLine>
            )}
          </div>
        </div>
      </>
    );
  };

  return (
    <SortableList items={items} fields={fields} itemClassName={(item) => cn(ROW, removedClass(item))}>
      {educationRow}
    </SortableList>
  );
}

type SectionProps = {
  title: string;
  children: ReactNode;
};

export function Section({ title, children }: SectionProps) {
  return (
    <section className="mt-14 print:mt-4">
      <h2 className="mb-2 text-lg font-bold print:mb-0">{title}</h2>
      {children}
    </section>
  );
}

type OptionalSectionProps<T> = {
  rows: T[];
  locale: Locale;
  // Edit-mode add/trash buttons.
  children: ReactNode;
};

// Hidden while it is empty, except in edit mode, where items are added.
export function CertificationSection({ rows, locale: pageLocale, children }: OptionalSectionProps<ResumeCertification>) {
  const session = useEditSession();
  const locale = useLocale(pageLocale);
  const { fields } = RESUME_SECTIONS.certification;
  const items = useItems(`${RESUME_URL}/certification`, rows, bySortOrder);
  if (!items.length && !session.chrome) return null;
  return (
    <Section title="Certifications">
      <SortableList items={items} fields={fields} itemClassName={(item) => cn(ROW, removedClass(item))}>
        {(item) => (
          <>
            <div className={LABEL}>
              <Text item={item} fields={fields} field="issued_date" />
            </div>
            <div className={cn(CONTENT, ITEM)}>
              <div className="min-w-0 flex-1">
                <h3 className={TITLE}>
                  <Text item={item} fields={fields} field={localizedKey('name', locale)} />
                </h3>
                {/* Edit mode: columns, so each field's 8px bleed and its open editor stay inside its own column. */}
                <div className={cn(BODY, 'flex flex-wrap items-baseline break-words', session.chrome ? 'gap-x-6 gap-y-1.5' : 'gap-x-2')}>
                  <span className={cn(session.chrome && 'min-w-0 flex-[1_1_12rem]')}>
                    <Text item={item} fields={fields} field={localizedKey('issuer', locale)} />
                  </span>
                  {(session.chrome || str(item.value.score)) && (
                    <span className={cn('tabular-nums', session.chrome ? 'w-32 shrink-0' : "before:mr-2 before:content-['·']")}>
                      <Text item={item} fields={fields} field="score" placeholder="점수 추가" />
                    </span>
                  )}
                </div>
              </div>
              <ItemTools url={item.url} row={item.row} fields={fields} title="자격증" locale={locale} pencil={false} className="mt-2" />
            </div>
          </>
        )}
      </SortableList>
      {children}
    </Section>
  );
}

// The employment type of a work entry in the page's language, quiet after the
// role. Empty shows nothing. In edit mode it is a dropdown (staged like any edit).
const NO_TYPE = '__none';
function EmploymentTypeText({ item, fields, locale }: { item: ListItem; fields: FieldDef[]; locale: Locale }) {
  const session = useEditSession();
  const key = str(item.value.employment_type);
  const label = Object.hasOwn(EMPLOYMENT_TYPES, key) ? EMPLOYMENT_TYPES[key as keyof typeof EMPLOYMENT_TYPES][locale] : '';
  if (!session.chrome) {
    return label ? <span className="font-normal text-muted-foreground"> · {label}</span> : null;
  }
  return (
    <Select
      value={key || NO_TYPE}
      onValueChange={(v) => session.setField(item.url, fields, item.row, 'employment_type', v === NO_TYPE ? '' : v)}
    >
      <SelectTrigger
        aria-label="고용 형태"
        className={cn(
          'ml-1 inline-flex h-8 w-auto max-w-full gap-2 rounded-sm border-0 bg-transparent px-2 text-sm/6 font-normal text-muted-foreground shadow-none hover:bg-secondary',
          str(item.value.employment_type) !== str(item.row.employment_type) && 'ring-1 ring-amber-500'
        )}
      >
        <SelectValue placeholder="고용 형태" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NO_TYPE}>없음</SelectItem>
        {Object.entries(EMPLOYMENT_TYPES).map(([value, l]) => (
          <SelectItem key={value} value={value}>
            {l[locale]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// The level of a language in the page's language. In edit mode it is a dropdown
// (the choice is staged in the edit session like any other edit).
function LanguageLevelText({ item, fields, locale }: { item: ListItem; fields: FieldDef[]; locale: Locale }) {
  const session = useEditSession();
  const key = str(item.value.proficiency);
  const label = Object.hasOwn(LANGUAGE_LEVELS, key) ? LANGUAGE_LEVELS[key as keyof typeof LANGUAGE_LEVELS][locale] : '';
  if (!session.chrome) return label;
  return (
    <Select value={key} onValueChange={(v) => session.setField(item.url, fields, item.row, 'proficiency', v)}>
      <SelectTrigger
        aria-label="수준"
        className={cn(
          '-mx-2 h-8 w-auto max-w-full gap-2 rounded-sm border-0 bg-transparent px-2 text-sm/6 shadow-none hover:bg-secondary',
          item.value.proficiency !== item.row.proficiency && 'ring-1 ring-amber-500'
        )}
      >
        <SelectValue placeholder="수준" />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(LANGUAGE_LEVELS).map(([value, l]) => (
          <SelectItem key={value} value={value}>
            {l[locale]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function LanguageSection({ rows, locale: pageLocale, children }: OptionalSectionProps<ResumeLanguage>) {
  const session = useEditSession();
  const locale = useLocale(pageLocale);
  const { fields } = RESUME_SECTIONS.language;
  const items = useItems(`${RESUME_URL}/language`, rows, bySortOrder);
  if (!items.length && !session.chrome) return null;
  return (
    <Section title="Languages">
      <SortableList items={items} fields={fields} itemClassName={(item) => cn(ROW, removedClass(item))}>
        {(item) => (
          <>
            <div className={LABEL}>
              <Text item={item} fields={fields} field={localizedKey('name', locale)} />
            </div>
            <div className={cn(CONTENT, ITEM)}>
              <div className="min-w-0 flex-1 text-sm/6">
                <LanguageLevelText item={item} fields={fields} locale={locale} />
              </div>
              <ItemTools url={item.url} row={item.row} fields={fields} title="언어" locale={locale} pencil={false} className="mt-2" />
            </div>
          </>
        )}
      </SortableList>
      {children}
    </Section>
  );
}

const bySkillLine = (a: Record<string, unknown>, b: Record<string, unknown>) =>
  Number(a.line ?? 0) - Number(b.line ?? 0) || bySortOrder(a, b);

export function SkillList({ rows, locale: pageLocale }: { rows: ResumeSkill[]; locale: Locale }) {
  const locale = useLocale(pageLocale);
  const session = useEditSession();
  const { fields } = RESUME_SECTIONS.skill;
  const endpoint = `${RESUME_URL}/skill`;
  const items = useItems(endpoint, rows, bySkillLine);

  // Each line is one group.
  const lines = [...new Set(items.map((item) => Number(item.value.line ?? 0)))];

  return lines.map((line) => {
    const group = items.filter((item) => Number(item.value.line ?? 0) === line);
    return (
      <div key={line} className={ROW}>
        <div className={LABEL}>{SKILL_GROUPS[line]}</div>
        <div className={CONTENT}>
          {session.chrome ? (
            <div className="flex flex-wrap gap-1.5">
              {group.map((item) => {
                const name = str(item.value.name);
                return (
                  <span key={item.url} className={cn(CHIP, removedClass(item))}>
                    <ItemTools url={item.url} row={item.row} fields={fields} title={name} label={name} locale={locale} />
                  </span>
                );
              })}
              <AddItemDialog
                endpoint={endpoint}
                fields={fields}
                name="기술 스택"
                label="태그"
                initial={{ line, sort_order: Number(group.at(-1)?.value.sort_order ?? 0) + 1 }}
                className={ADD_CHIP}
              />
            </div>
          ) : (
            <Dots items={group.map((item) => str(item.value.name))} />
          )}
        </div>
      </div>
    );
  });
}

// Newest first (start_month desc), then id, like the server query.
const byStartMonth = (a: Record<string, unknown>, b: Record<string, unknown>) => {
  const am = str(a.start_month);
  const bm = str(b.start_month);
  if (am !== bm) return am < bm ? 1 : -1;
  return Number(a.id ?? Infinity) - Number(b.id ?? Infinity);
};

const splitTags = (tags: string) =>
  tags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

// Tags of a project as chips: a quiet x removes one, "+ tag" adds one. The tags
// are one comma-separated field, so this only stages an edit of that field.
function TagChips({ item, fields, locale }: { item: ListItem; fields: FieldDef[]; locale: Locale }) {
  const session = useEditSession();
  const [adding, setAdding] = useState(false);
  const key = localizedKey('tags', locale);
  const tags = splitTags(str(item.value[key]));
  const write = (next: string[]) => session.setField(item.url, fields, item.row, key, next.join(', '));
  const add = (text: string) => {
    const tag = text.replace(/,/g, ' ').trim();
    setAdding(false);
    if (tag && !tags.includes(tag)) write([...tags, tag]);
  };
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span key={tag} className={cn(CHIP, 'gap-1')}>
          {tag}
          <RemoveButton label={tag} onClick={() => write(tags.filter((t) => t !== tag))} />
        </span>
      ))}
      {adding ? (
        <input
          autoFocus
          aria-label="태그 추가"
          className="h-8 w-28 rounded-full border bg-transparent px-3 text-xs outline-none focus:border-foreground pointer-coarse:text-base"
          onBlur={(e) => add(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (isComposing(e)) return;
            if (e.key === 'Enter') add(e.currentTarget.value);
            if (e.key === 'Escape') setAdding(false);
          }}
        />
      ) : (
        <Button variant="outline" className={ADD_CHIP} aria-label="태그 추가" onClick={() => setAdding(true)}>
          <Plus /> 태그
        </Button>
      )}
    </div>
  );
}

type ProjectDialogProps = {
  project: ProjectRow;
  title: ReactNode;
  body: ReactNode;
  locale: Locale;
  // Contains the DialogTrigger.
  children: ReactNode;
};

function ProjectDialog({ project, title, body, locale, children }: ProjectDialogProps) {
  const view = toProject(project, locale);
  return (
    <D.Dialog>
      {children}
      <D.DialogContent className="gap-0 px-0 pb-3">
        <D.DialogTitle className="text-center text-xl">{title}</D.DialogTitle>
        <div className="mt-1 text-center text-sm text-gray-500">
          {view.startMonthString} - {view.endMonthString}
        </div>
        <div className="mt-2 max-h-[60vh] overflow-y-scroll sm:max-h-[70vh]">{body}</div>
        <D.DialogDescription className="sr-only"></D.DialogDescription>
      </D.DialogContent>
    </D.Dialog>
  );
}

// Projects shown before "More".
const PROJECT_LIMIT = 4;

type ProjectListProps = {
  rows: ProjectRow[];
  bodies: ProjectBodies;
  fields: FieldDef[];
  locale: Locale;
};

export function ProjectList({ rows, bodies, fields, locale: pageLocale }: ProjectListProps) {
  const locale = useLocale(pageLocale);
  const session = useEditSession();
  const items = useItems(PROJECTS_URL, rows, byStartMonth);
  const [all, setAll] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const text = TEXT[locale];

  const showAll = () => {
    setAll(true);
    // The button goes away: move the focus to the first project it revealed.
    requestAnimationFrame(() =>
      list.current?.children[PROJECT_LIMIT]?.querySelector<HTMLElement>('button, a')?.focus({ preventScroll: true })
    );
  };

  return (
    <>
      <div ref={list}>
        {items.map((item, i) => {
          const row = item.value as ProjectRow;
          const project = toProject(row, locale);
          const period = (
            <Period item={item} fields={fields} start="start_month" end="end_month" locale={locale} format={(v) => month(v, locale)} />
          );
          if (session.chrome) {
            return (
              <div key={item.url} className={cn(ROW, removedClass(item))}>
                {period}
                <div className={cn(CONTENT, ITEM)}>
                  <div className="min-w-0 flex-1">
                    <h3 className={TITLE}>
                      <Text item={item} fields={fields} field={localizedKey('title', locale)} />
                    </h3>
                    <div className={BODY}>
                      <Text item={item} fields={fields} field={localizedKey('description', locale)} />
                    </div>
                    <div className="mt-2">
                      <TagChips item={item} fields={fields} locale={locale} />
                    </div>
                    <LinkField item={item} fields={fields} />
                  </div>
                  {/* Everything in the row is edited in place; the text button opens the
                      sheet for what the row does not show (body, slug, other languages). */}
                  <ItemTools url={item.url} row={item.row} fields={fields} title="프로젝트" label="본문" locale={locale} className="mt-2" />
                </div>
              </div>
            );
          }
          // A new project's body is rendered on the server once it is saved.
          const body = item.pending ? null : bodies[locale]?.[item.row.id as number];
          return (
            // Print shows every project.
            <div key={item.url} className={cn(ROW, 'group relative', !all && i >= PROJECT_LIMIT && 'hidden print:flex')}>
              {period}
              <div className={CONTENT}>
                <h3 className={TITLE}>
                  {body ? (
                    <ProjectDialog project={row} title={project.title} body={body} locale={locale}>
                      {/* The trigger covers the whole row. */}
                      <D.DialogTrigger className="text-left underline-offset-4 outline-none after:absolute after:-inset-x-2 after:inset-y-0 after:rounded-sm group-hover:underline focus-visible:after:ring-1 focus-visible:after:ring-ring">
                        {project.title}
                      </D.DialogTrigger>
                    </ProjectDialog>
                  ) : (
                    project.title
                  )}
                  {project.link && (
                    <a
                      className="relative z-10 ml-2 text-xs font-medium text-muted-foreground hover:text-foreground hover:underline print:hidden"
                      href={project.link}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {text.link} ↗
                    </a>
                  )}
                </h3>
                <div className={BODY}>{project.desc}</div>
                <div className="mt-2 print:mt-0">
                  <Dots items={splitTags(project.tags)} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {!session.chrome && !all && items.length > PROJECT_LIMIT && (
        <Button variant="secondary" className="mt-2 h-8 rounded-full px-3 shadow-none print:hidden" onClick={showAll}>
          {text.more} ({items.length - PROJECT_LIMIT})
        </Button>
      )}
    </>
  );
}
