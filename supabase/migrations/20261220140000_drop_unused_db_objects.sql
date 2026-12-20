-- Drop database objects the app no longer uses.
-- HOT / view counting was removed from the code in #20.
drop function if exists public.increment_post_view(bigint, text, integer);
drop function if exists public.get_hot_posts(integer, integer);
drop table if exists public.post_view_ip;
drop table if exists public.post_view_daily;
alter table public.post drop column if exists view_count;

-- Leftover from the series -> track rename.
drop function if exists public.get_series_name(integer);

-- Only held the old RESUME/CV link, which was removed from the About page.
drop table if exists public.variable;
