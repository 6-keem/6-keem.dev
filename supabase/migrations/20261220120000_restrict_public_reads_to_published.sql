-- The publishable (anon) key could read unpublished posts and their content
-- straight from the REST API. Replace whatever policies exist on these tables
-- with read-only access to published rows. Writes go through the secret key
-- (service_role), which bypasses RLS, so no write policies are needed.

do $$
declare
  pol record;
begin
  for pol in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public' and tablename in ('post', 'post_detail', 'track')
  loop
    execute format('drop policy %I on public.%I', pol.policyname, pol.tablename);
  end loop;
end $$;

alter table public.post enable row level security;
alter table public.post_detail enable row level security;
alter table public.track enable row level security;

create policy "published posts are readable by anyone"
  on public.post for select
  to anon, authenticated
  using (published = true);

create policy "details of published posts are readable by anyone"
  on public.post_detail for select
  to anon, authenticated
  using (exists (
    select 1 from public.post p
    where p.id = post_detail.post_id and p.published = true
  ));

create policy "track is readable by anyone"
  on public.track for select
  to anon, authenticated
  using (true);

-- Leftover dashboard-template policies that let anyone holding the public key
-- upload or overwrite .jpg files under image-bucket/public/. Nothing uses that
-- folder; uploads go through /api/uploads/images with the secret key.
drop policy if exists "Give anon users access to JPG images in folder 1fti7bw_0" on storage.objects;
drop policy if exists "Give anon users access to JPG images in folder 1fti7bw_1" on storage.objects;
drop policy if exists "Give anon users access to JPG images in folder 1fti7bw_2" on storage.objects;
