-- About page: an optional free-text score on a certification (e.g. "N1 165/180"),
-- one value shared by all languages. Additive only; existing rows stay null and
-- the page hides what is empty.
--
-- To revert (drops whatever was entered since):
--   alter table public.resume_certification drop column score;

alter table public.resume_certification add column score text;
