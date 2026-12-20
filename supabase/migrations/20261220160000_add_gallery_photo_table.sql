-- Gallery photos, moved out of src/gallery/**/*.mdx frontmatter.
--
-- The image itself lives in the Storage bucket (SUPABASE_BUCKET, image-bucket);
-- storage_path is the object path inside that bucket. Text is single-language.
-- The anon key may only read rows that are not deleted; writes go through
-- /api/admin/gallery with the secret key (service_role), which bypasses RLS,
-- so there are no write policies.

create table public.gallery_photo (
  id bigint generated always as identity primary key,
  storage_path text not null unique,
  title text,
  description text,
  location text,
  tags text[] not null default '{}',
  taken_on date not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index gallery_photo_taken_on_idx on public.gallery_photo (taken_on desc, id desc)
  where deleted_at is null;

alter table public.gallery_photo enable row level security;

create policy "non-deleted gallery photos are readable by anyone"
  on public.gallery_photo for select
  to anon, authenticated
  using (deleted_at is null);
