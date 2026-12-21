-- About page: certifications, languages, and the GPA and awards of a school.
--
-- Same conventions as 20261220130000_add_resume_tables.sql: one column per
-- language, sort_order, soft delete through deleted_at, read-only for the anon
-- key (writes go through /api/admin/* with the secret key). Additive only and
-- no rows are added: the page hides what is empty.
--
-- To revert (drops whatever was entered since):
--   drop table public.resume_education_award;
--   drop table public.resume_certification;
--   drop table public.resume_language;
--   alter table public.resume_education drop column gpa;

alter table public.resume_education add column gpa text;

create table public.resume_education_award (
  id bigint generated always as identity primary key,
  education_id bigint not null references public.resume_education (id) on delete cascade,
  text_ko text not null,
  text_en text not null,
  text_jp text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index resume_education_award_education_id_idx on public.resume_education_award (education_id);

create table public.resume_certification (
  id bigint generated always as identity primary key,
  name_ko text not null,
  name_en text not null,
  name_jp text not null,
  issuer_ko text not null,
  issuer_en text not null,
  issuer_jp text not null,
  issued_date text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.resume_language (
  id bigint generated always as identity primary key,
  name_ko text not null,
  name_en text not null,
  name_jp text not null,
  level_ko text not null,
  level_en text not null,
  level_jp text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.resume_education_award enable row level security;
alter table public.resume_certification enable row level security;
alter table public.resume_language enable row level security;

create policy "visible awards are readable by anyone"
  on public.resume_education_award for select
  to anon, authenticated
  using (deleted_at is null and exists (
    select 1 from public.resume_education e
    where e.id = resume_education_award.education_id and e.deleted_at is null
  ));

create policy "non-deleted certifications are readable by anyone"
  on public.resume_certification for select
  to anon, authenticated
  using (deleted_at is null);

create policy "non-deleted languages are readable by anyone"
  on public.resume_language for select
  to anon, authenticated
  using (deleted_at is null);
