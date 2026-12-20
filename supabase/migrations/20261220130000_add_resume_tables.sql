-- About page (resume) data, moved out of src/data/resume-data-{ko,en,jp}.tsx.
--
-- Localized text has one column per language (<field>_ko, <field>_en,
-- <field>_jp); everything else is a single column. List items are ordered by
-- sort_order and soft-deleted through deleted_at, so they can be restored
-- from the trash. The anon key may only read rows that are not deleted;
-- writes go through /api/admin/* with the secret key (service_role), which
-- bypasses RLS, so there are no write policies.

-- Single row: basic info shown at the top of the page.
create table public.resume_profile (
  id smallint primary key default 1 check (id = 1),
  name_ko text not null,
  name_en text not null,
  name_jp text not null,
  initials_ko text not null,
  initials_en text not null,
  initials_jp text not null,
  about_ko text not null,
  about_en text not null,
  about_jp text not null,
  summary_ko text not null,
  summary_en text not null,
  summary_jp text not null,
  location_ko text not null,
  location_en text not null,
  location_jp text not null,
  location_link text,
  avatar_url text,
  email text,
  updated_at timestamptz not null default now()
);

create table public.resume_work (
  id bigint generated always as identity primary key,
  company_ko text not null,
  company_en text not null,
  company_jp text not null,
  title_ko text not null,
  title_en text not null,
  title_jp text not null,
  description_ko text not null,
  description_en text not null,
  description_jp text not null,
  link text,
  start_date text not null, -- free-form label, e.g. '2025.06'
  end_date text,            -- null renders as 'Present'
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.resume_work_point (
  id bigint generated always as identity primary key,
  work_id bigint not null references public.resume_work (id) on delete cascade,
  text_ko text not null,
  text_en text not null,
  text_jp text not null,
  project_slug text, -- when set, the point opens that career project in a dialog
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index resume_work_point_work_id_idx on public.resume_work_point (work_id);

create table public.resume_education (
  id bigint generated always as identity primary key,
  school_ko text not null,
  school_en text not null,
  school_jp text not null,
  degree_ko text not null,
  degree_en text not null,
  degree_jp text not null,
  start_date text not null,
  end_date text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.resume_social (
  id bigint generated always as identity primary key,
  name text not null,
  url text not null,
  icon text not null, -- key into SOCIAL_ICONS in src/components/about/social-icons.tsx
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- Tech stack badges (shields.io images), grouped into rows by line.
create table public.resume_skill (
  id bigint generated always as identity primary key,
  name text not null,
  badge_url text not null,
  line integer not null default 0,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.resume_profile enable row level security;
alter table public.resume_work enable row level security;
alter table public.resume_work_point enable row level security;
alter table public.resume_education enable row level security;
alter table public.resume_social enable row level security;
alter table public.resume_skill enable row level security;

create policy "resume profile is readable by anyone"
  on public.resume_profile for select
  to anon, authenticated
  using (true);

create policy "non-deleted work is readable by anyone"
  on public.resume_work for select
  to anon, authenticated
  using (deleted_at is null);

create policy "visible work points are readable by anyone"
  on public.resume_work_point for select
  to anon, authenticated
  using (deleted_at is null and exists (
    select 1 from public.resume_work w
    where w.id = resume_work_point.work_id and w.deleted_at is null
  ));

create policy "non-deleted education is readable by anyone"
  on public.resume_education for select
  to anon, authenticated
  using (deleted_at is null);

create policy "non-deleted social links are readable by anyone"
  on public.resume_social for select
  to anon, authenticated
  using (deleted_at is null);

create policy "non-deleted skills are readable by anyone"
  on public.resume_skill for select
  to anon, authenticated
  using (deleted_at is null);
