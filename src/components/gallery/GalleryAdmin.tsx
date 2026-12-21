'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import EditableText from '@/components/admin/EditableText';
import { useEditSession } from '@/components/admin/edit-session';
import { editableFields, toFormValues, validateFields, type FieldDef } from '@/lib/admin-fields';
import { adminRequest } from '@/lib/admin-client';
import { cn } from '@/lib/utils';

type Row = Record<string, unknown> & { id: number; thumbnail: string };

type Props = {
  fields: FieldDef[];
  items: Row[];
  trash: Row[];
};

// An uploaded file whose details are still being filled in (not staged yet).
type Draft = { key: number; path: string; thumbnail: string; values: Record<string, string> };

export const GALLERY_ENDPOINT = '/api/admin/gallery';
const today = () => new Date().toISOString().slice(0, 10);

// Deletes an uploaded file that will not be saved. The server keeps it if a
// gallery row already points at it (e.g. it was just saved).
const discardUpload = (path: string) =>
  fetch(`${GALLERY_ENDPOINT}/uploads`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path }),
    keepalive: true,
  }).catch(console.error);

let nextDraft = 0;

// Admin-only gallery editor (edit mode): a thumbnail grid of every photo whose
// details are edited inline and staged in the edit session until Save. Upload
// adds a draft card to fill in; deleting is staged too, and the trash restores
// deleted photos right away.
export default function GalleryAdmin({ fields, items, trash }: Props) {
  const session = useEditSession();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  // Uploaded paths staged as new items: a path that leaves the session without
  // being saved (removed, or the whole session cancelled) is deleted.
  const staged = useRef(new Set<string>());
  const draftPaths = useRef<string[]>([]);

  const editable = editableFields(fields);
  const created = session.created(GALLERY_ENDPOINT);
  const createdPaths = created.map((c) => c.values.storage_path).join('\n');

  useEffect(() => {
    const live = new Set(createdPaths.split('\n'));
    for (const path of staged.current) {
      if (live.has(path)) continue;
      staged.current.delete(path);
      discardUpload(path);
    }
  }, [createdPaths]);

  useEffect(() => {
    draftPaths.current = drafts.map((d) => d.path);
  }, [drafts]);

  // A draft with details typed in is work that closing would lose.
  const typed = drafts.some((d) => editable.some((f) => f.name !== 'taken_on' && d.values[f.name]?.trim()));
  const { hold } = session;
  useEffect(() => {
    hold('gallery-draft', typed);
    return () => hold('gallery-draft', false);
  }, [typed, hold]);

  // Closing edit mode drops the drafts along with the session's changes.
  useEffect(() => {
    if (session.editing || !draftPaths.current.length) return;
    draftPaths.current.forEach(discardUpload);
    setDrafts([]);
  }, [session.editing]);

  // Leaving the page drops the drafts and pending items with it.
  useEffect(() => {
    const stagedPaths = staged.current;
    return () => {
      for (const path of [...draftPaths.current, ...stagedPaths]) discardUpload(path);
    };
  }, []);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      try {
        const form = new FormData();
        form.append('file', file);
        form.append('folder', 'gallery');
        const res = await fetch('/api/uploads/images', { method: 'POST', body: form });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          toast.error(data.error ?? `업로드 실패 (${res.status})`);
          continue;
        }
        const values = toFormValues(editable, { taken_on: today() });
        setDrafts((prev) => [...prev, { key: ++nextDraft, path: data.path, thumbnail: data.url, values }]);
      } catch (e) {
        console.error(e);
        toast.error('업로드 실패');
      }
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const setDraft = (key: number, name: string, value: string) =>
    setDrafts((prev) => prev.map((d) => (d.key === key ? { ...d, values: { ...d.values, [name]: value } } : d)));

  const cancelDraft = (draft: Draft) => {
    setDrafts((prev) => prev.filter((d) => d.key !== draft.key));
    discardUpload(draft.path);
  };

  const stageDraft = (draft: Draft) => {
    staged.current.add(draft.path);
    // thumbnail is not a field: the server ignores it, the preview shows it.
    session.create(GALLERY_ENDPOINT, fields, { ...draft.values, storage_path: draft.path, thumbnail: draft.thumbnail });
    setDrafts((prev) => prev.filter((d) => d.key !== draft.key));
  };

  const restore = async (row: Row) => {
    if (!(await adminRequest(`${GALLERY_ENDPOINT}/${row.id}/restore`, 'POST'))) return;
    toast.success('복구했습니다');
    router.refresh();
  };

  if (!session.chrome) return null;

  return (
    <div className="mb-[72px] space-y-6">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">사진 {items.length}장</p>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/gif,image/webp,image/avif"
          className="hidden"
          onChange={(e) => onFiles(e.target.files)}
        />
        <Button size="sm" className="h-10 rounded-full px-[18px] font-semibold shadow-none" disabled={uploading} onClick={() => fileRef.current?.click()}>
          <Upload /> {uploading ? '업로드 중...' : '사진 업로드'}
        </Button>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(max(160px,17%),1fr))] gap-4">
        {drafts.map((d) => {
          const { errors } = validateFields(d.values, editable);
          return (
            <Card key={`draft-${d.key}`} thumbnail={d.thumbnail} className="ring-2 ring-primary">
              {editable.map((f) => {
                const props = {
                  value: d.values[f.name],
                  placeholder: f.label,
                  'aria-label': f.label,
                  onChange: (e: { target: { value: string } }) => setDraft(d.key, f.name, e.target.value),
                };
                return f.kind === 'textarea' ? (
                  <Textarea key={f.name} rows={2} className="focus-visible:ring-foreground" {...props} />
                ) : (
                  <Input key={f.name} type={f.kind === 'date' ? 'date' : undefined} className="h-8 focus-visible:ring-foreground dark:[color-scheme:dark]" {...props} />
                );
              })}
              <div className="flex justify-end gap-1">
                <Button size="sm" variant="ghost" onClick={() => cancelDraft(d)}>
                  취소
                </Button>
                <Button size="sm" disabled={errors.length > 0} onClick={() => stageDraft(d)}>
                  <Plus /> 추가
                </Button>
              </div>
            </Card>
          );
        })}

        {created.map((c) => (
          <Card
            key={c.id}
            thumbnail={c.values.thumbnail}
            className="ring-2 ring-amber-500"
            action={
              <Button size="icon" variant="secondary" aria-label="추가 취소" onClick={() => session.setRemoved(c.id, true)}>
                <X />
              </Button>
            }
          >
            <p className="text-xs text-amber-600">추가 예정</p>
            <p className="truncate">{c.values.title || c.values.taken_on}</p>
          </Card>
        ))}

        {items.map((row) => {
          const url = `${GALLERY_ENDPOINT}/${row.id}`;
          const removed = session.isRemoved(url);
          return (
            <Card
              key={row.id}
              thumbnail={row.thumbnail}
              className={cn(removed && 'opacity-45')}
              action={
                <Button
                  size="icon"
                  variant="destructive"
                  className="size-8 shadow-none"
                  aria-label={removed ? '삭제 취소' : '삭제'}
                  title={removed ? '삭제 취소' : '삭제'}
                  onClick={() => session.setRemoved(url, !removed)}
                >
                  <Trash2 />
                </Button>
              }
            >
              <div className="break-words text-base" inert={removed}>
                {editable.map((f) => (
                  <EditableText
                    key={f.name}
                    url={url}
                    fields={fields}
                    row={row}
                    field={f.name}
                    multiline={f.kind === 'textarea'}
                    quiet
                    className="min-h-9 whitespace-pre-wrap"
                  />
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      <details>
        <summary className="cursor-pointer text-sm text-muted-foreground">휴지통 ({trash.length})</summary>
        {trash.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">비어 있습니다.</p>
        ) : (
          <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {trash.map((row) => (
              <Card
                key={row.id}
                compact
                thumbnail={row.thumbnail}
                action={
                  <Button size="icon" variant="secondary" aria-label="복구" onClick={() => restore(row)}>
                    <RotateCcw />
                  </Button>
                }
              >
                <p className="truncate text-xs text-muted-foreground">{String(row.title || row.taken_on)}</p>
              </Card>
            ))}
          </div>
        )}
      </details>
    </div>
  );
}

// Thumbnail with an action button on it, and details below it.
function Card({
  thumbnail,
  action,
  compact,
  className,
  children,
}: {
  thumbnail: string;
  action?: ReactNode;
  // Smaller card for the trash.
  compact?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('overflow-hidden rounded-xl border bg-background text-sm', className)}>
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumbnail} alt="" className={cn('w-full object-cover', compact ? 'aspect-[4/3]' : 'h-[162px]')} draggable={false} />
        {action && <div className="absolute right-2 top-2">{action}</div>}
      </div>
      <div className={cn('space-y-1.5', compact ? 'p-3' : 'px-5 py-3')}>{children}</div>
    </div>
  );
}
