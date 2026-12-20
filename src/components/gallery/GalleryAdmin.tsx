'use client';

import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { FieldDef } from '@/lib/admin-fields';
import AdminItemList from '@/components/admin/AdminItemList';
import ItemSheet from '@/components/admin/ItemSheet';
import { useEditSession } from '@/components/admin/edit-session';
import { adminRequest } from '@/lib/admin-client';

type Row = Record<string, unknown> & { id: number };

type Props = {
  fields: FieldDef[];
  items: Row[];
  trash: Row[];
};

const ENDPOINT = '/api/admin/gallery';
const today = () => new Date().toISOString().slice(0, 10);

// Admin-only gallery editor: upload a photo to Storage, then fill in its
// details; edit, delete and restore through the shared list editor. Shown in
// edit mode only.
export default function GalleryAdmin({ fields, items, trash }: Props) {
  const session = useEditSession();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedPath, setUploadedPath] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/uploads/images', { method: 'POST', body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? `업로드 실패 (${res.status})`);
        return;
      }
      setUploadedPath(data.path);
    } catch (e) {
      console.error(e);
      toast.error('업로드 실패');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onCreate = async (values: Record<string, string>) => {
    if (!(await adminRequest(ENDPOINT, 'POST', values))) return false;
    toast.success('저장했습니다');
    router.refresh();
    return true;
  };

  if (!session.chrome) return null;

  return (
    <div className="mb-8">
      <div className="flex justify-end">
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp,image/avif"
          className="hidden"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        <Button size="sm" variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()}>
          <Upload /> {uploading ? '업로드 중...' : '사진 업로드'}
        </Button>
      </div>

      {/* Collapsed by default: the list has one line per photo. */}
      <details className="mt-2">
        <summary className="cursor-pointer text-sm text-muted-foreground">사진 목록 편집 ({items.length})</summary>
        <AdminItemList
          title="갤러리 사진"
          endpoint={ENDPOINT}
          fields={fields}
          labelKey="label"
          items={items}
          trash={trash}
          newItem={{ taken_on: today() }}
        />
      </details>

      {uploadedPath && (
        <ItemSheet
          open
          onOpenChange={(v) => !v && setUploadedPath(null)}
          title="새 사진 정보"
          fields={fields}
          initial={{ storage_path: uploadedPath, taken_on: today() }}
          onSubmit={onCreate}
        />
      )}
    </div>
  );
}
