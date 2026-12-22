-- About page: a language's level is one of LinkedIn's five proficiency levels,
-- picked from a fixed list, instead of free text per language. The labels are
-- rendered per locale from code, so only the key is stored.
--
-- Additive: level_ko/en/jp stay (now nullable) because the live app still reads
-- them until the release that uses `proficiency`. Null until an admin picks one.
--
-- To revert (the keys picked since are lost; rows without level text would then
-- need a value before the not null can be restored):
--   alter table public.resume_language drop column proficiency;
--   alter table public.resume_language alter column level_ko set not null;
--   alter table public.resume_language alter column level_en set not null;
--   alter table public.resume_language alter column level_jp set not null;

alter table public.resume_language
  add column proficiency text
  constraint resume_language_proficiency_check
  check (proficiency in ('elementary', 'limited_working', 'professional_working', 'full_professional', 'native_bilingual'));

alter table public.resume_language alter column level_ko drop not null;
alter table public.resume_language alter column level_en drop not null;
alter table public.resume_language alter column level_jp drop not null;
