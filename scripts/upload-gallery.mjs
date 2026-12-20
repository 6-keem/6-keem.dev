// One-off: uploads public/gallery/**/*.jpg to the Storage bucket under the
// same path (public/gallery/europe/2024-2/rome-1.jpg -> gallery/europe/2024-2/rome-1.jpg),
// which is what the gallery_photo seed migration points at. Files that are
// already in the bucket are skipped, so it is safe to run again.
//
//   node --env-file=.env.local scripts/upload-gallery.mjs [--dry-run]
//
// Needs NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY and SUPABASE_BUCKET.
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const SRC = 'public/gallery';
const dryRun = process.argv.includes('--dry-run');

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: key, SUPABASE_BUCKET: bucket } = process.env;
if (!url || !key || !bucket) {
  console.error('Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY and SUPABASE_BUCKET.');
  process.exit(1);
}
const storage = createClient(url, key, { auth: { persistSession: false } }).storage.from(bucket);

// Local files grouped by folder, as bucket paths: { 'gallery/europe/2024-2': ['rome-1.jpg', ...] }
const folders = {};
for (const rel of fs.readdirSync(SRC, { recursive: true })) {
  if (!rel.endsWith('.jpg')) continue;
  const objectPath = path.posix.join('gallery', rel.split(path.sep).join('/'));
  (folders[path.posix.dirname(objectPath)] ??= []).push(path.posix.basename(objectPath));
}

let uploaded = 0;
let skipped = 0;
for (const [folder, names] of Object.entries(folders)) {
  const { data: existing, error: listError } = await storage.list(folder, { limit: 1000 });
  if (listError) throw listError;
  const have = new Set(existing.map((o) => o.name));

  for (const name of names.sort()) {
    const objectPath = `${folder}/${name}`;
    if (have.has(name)) {
      skipped++;
      continue;
    }
    if (dryRun) {
      console.log(`would upload ${objectPath}`);
      uploaded++;
      continue;
    }
    const body = fs.readFileSync(path.join(SRC, path.posix.relative('gallery', objectPath)));
    const { error } = await storage.upload(objectPath, body, { contentType: 'image/jpeg', upsert: false });
    if (error) throw new Error(`${objectPath}: ${error.message}`);
    console.log(`uploaded ${objectPath}`);
    uploaded++;
  }
}

console.log(`${dryRun ? 'would upload' : 'uploaded'} ${uploaded}, skipped ${skipped} (already in ${bucket})`);
