-- About page: a work entry can say its employment type (internship, full-time,
-- ...), picked from a fixed list. The labels are rendered per locale from code,
-- so only the key is stored. Null (nothing shown) until an admin picks one.
--
-- Additive: the live app ignores the column until the release that uses it.
--
-- To revert (the types picked since are lost):
--   alter table public.resume_work drop column employment_type;

alter table public.resume_work
  add column employment_type text
  constraint resume_work_employment_type_check
  check (employment_type in ('full_time', 'contract', 'internship', 'part_time', 'freelance'));
