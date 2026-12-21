import { unstable_cache } from 'next/cache';
import type { Photo } from '@/config/types';
import type { FieldDef, FieldValue } from '@/lib/admin-fields';
import { PUBLIC_DATA_TAG, supabase, supabaseAdmin } from '@/lib/supabase';

export const GALLERY_TABLE = 'gallery_photo';

export type GalleryPhotoRow = {
  id: number;
  storage_path: string;
  title: string | null;
  description: string | null;
  location: string | null;
  tags: string[];
  taken_on: string;
  deleted_at: string | null;
};

// Editable fields. tags is entered as a comma-separated list. storage_path
// comes from the upload and is never edited: changing it breaks the link to the file.
export const GALLERY_FIELDS: FieldDef[] = [
  { name: 'storage_path', label: '스토리지 경로 (버킷 내)', required: true, readOnly: true },
  { name: 'taken_on', label: '날짜 (YYYY-MM-DD)', required: true, kind: 'date' },
  { name: 'title', label: '제목' },
  { name: 'description', label: '설명', kind: 'textarea' },
  { name: 'location', label: '위치' },
  { name: 'tags', label: '태그 (쉼표로 구분)' },
];

// Turns validated form values into a row, or returns null if the date is invalid.
// A missing date or tags is left out (an update that does not touch it).
export function toGalleryRow(values: Record<string, FieldValue>) {
  if ('taken_on' in values) {
    const takenOn = String(values.taken_on);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(takenOn) || Number.isNaN(Date.parse(takenOn))) return null;
  }
  if (!('tags' in values)) return values;
  const tags = String(values.tags ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  return { ...values, tags };
}

export const photoUrl = (storagePath: string) =>
  supabase.storage.from(process.env.SUPABASE_BUCKET!).getPublicUrl(storagePath).data.publicUrl;

// Non-deleted photos, newest first. Cached until an admin write, or for an hour so
// rows changed directly in the database show up too.
export const getPhotoList = unstable_cache(async (): Promise<Photo[]> => {
  const { data, error } = await supabase
    .from(GALLERY_TABLE)
    .select('*')
    .is('deleted_at', null)
    .order('taken_on', { ascending: false })
    .order('id', { ascending: false });
  if (error) throw error;
  return (data as GalleryPhotoRow[]).map((row) => ({
    id: row.id,
    thumbnail: photoUrl(row.storage_path),
    title: row.title ?? '',
    tags: row.tags,
    location: row.location ?? '',
    takenOn: row.taken_on,
  }));
}, ['photo-list-v2'], { tags: [PUBLIC_DATA_TAG], revalidate: 3600 });

// Rows for the admin editor, deleted ones included. Uses the secret key:
// RLS hides deleted rows from the public client.
export async function getGalleryAdminRows() {
  const { data, error } = await supabaseAdmin()
    .from(GALLERY_TABLE)
    .select('*')
    .order('taken_on', { ascending: false })
    .order('id', { ascending: false });
  if (error) throw error;
  // The editor edits tags as one comma-separated string and shows the thumbnail.
  const rows = (data as GalleryPhotoRow[]).map((row) => ({
    ...row,
    tags: row.tags.join(', '),
    thumbnail: photoUrl(row.storage_path),
  }));
  return { items: rows.filter((r) => !r.deleted_at), trash: rows.filter((r) => r.deleted_at) };
}
