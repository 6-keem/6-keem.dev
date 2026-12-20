-- Projects shown on the About page, moved out of
-- src/projects/section/<slug>/{ko,en,jp}.mdx.
--
-- Same pattern as the resume_* tables: localized text has one column per
-- language, rows are soft-deleted through deleted_at, the anon key may only
-- read rows that are not deleted, and writes go through /api/admin/projects
-- with the secret key (service_role), so there are no write policies.
create table public.project (
  id bigint generated always as identity primary key,
  -- Stable key; resume_work_point.project_slug points here.
  slug text not null unique,
  title_ko text not null,
  title_en text not null,
  title_jp text not null,
  description_ko text not null,
  description_en text not null,
  description_jp text not null,
  tags_ko text not null, -- comma-separated badges
  tags_en text not null,
  tags_jp text not null,
  -- MDX body, rendered like a blog post.
  body_ko text not null,
  body_en text not null,
  body_jp text not null,
  link text,
  start_month text not null check (start_month ~ '^\d{4}-\d{2}$'),
  end_month text check (end_month ~ '^\d{4}-\d{2}$'), -- null renders as "present"
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.project enable row level security;

create policy "non-deleted projects are readable by anyone"
  on public.project for select
  to anon, authenticated
  using (deleted_at is null);
