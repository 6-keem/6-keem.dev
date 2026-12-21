-- The bucket is public, so image URLs work without any policy. These policies
-- only let anyone holding the public key list every file name in it. Uploads and
-- deletes go through the server with the secret key, which bypasses RLS.
--
-- Revert:
--   create policy "Enable read access for all users" on storage.objects for select using (true);
--   create policy "Enable read access for all users" on storage.buckets for select using (true);

drop policy if exists "Enable read access for all users" on storage.objects;
drop policy if exists "Enable read access for all users" on storage.buckets;
