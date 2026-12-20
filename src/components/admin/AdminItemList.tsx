'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { FieldDef } from '@/lib/admin-fields';
import { adminRequest } from '@/lib/admin-client';
import { useEditSession } from './edit-session';
import ItemSheet from './ItemSheet';

type Row = Record<string, unknown> & { id: number };

type Props = {
  title: string;
  // Base URL of the item API: POST {endpoint}, PATCH/DELETE {endpoint}/{id},
  // POST {endpoint}/{id}/restore.
  endpoint: string;
  fields: FieldDef[];
  labelKey: string;
  items: Row[];
  trash: Row[];
  newItem?: Record<string, unknown>;
};

// Admin-only editor for a list of items: add, edit, (soft) delete, and
// restore from the trash, each sent right away. Shown in edit mode only.
// Interim: About and gallery move to inline editing on the edit session.
export default function AdminItemList({ title, endpoint, fields, labelKey, items, trash, newItem = {} }: Props) {
  const session = useEditSession();
  const router = useRouter();
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [trashOpen, setTrashOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const label = (row: Row) => String(row[labelKey] ?? `#${row.id}`);

  const run = async (url: string, method: string, done: string) => {
    setBusy(true);
    const ok = await adminRequest(url, method);
    setBusy(false);
    if (!ok) return;
    toast.success(done);
    router.refresh();
  };

  const onSave = async (values: Record<string, string>) => {
    const isNew = editing === 'new';
    const ok = await adminRequest(isNew ? endpoint : `${endpoint}/${(editing as Row).id}`, isNew ? 'POST' : 'PATCH', values);
    if (!ok) return false;
    toast.success('저장했습니다');
    router.refresh();
    return true;
  };

  if (!session.chrome) return null;

  const onDelete = (row: Row) => {
    if (!confirm(`"${label(row)}" 항목을 휴지통으로 옮길까요?`)) return;
    run(`${endpoint}/${row.id}`, 'DELETE', '휴지통으로 옮겼습니다');
  };

  return (
    <div className="mt-4 rounded-lg border bg-card p-3 text-sm print:hidden">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-semibold">{title}</span>
        <div className="flex gap-1">
          <Button size="sm" variant="outline" onClick={() => setEditing('new')}>
            <Plus /> 추가
          </Button>
          <Button size="sm" variant="outline" onClick={() => setTrashOpen(true)}>
            <Trash2 /> 휴지통 ({trash.length})
          </Button>
        </div>
      </div>

      <ul className="space-y-1">
        {items.map((row) => (
          <li key={row.id} className="flex items-center justify-between gap-2">
            <span className="truncate text-muted-foreground">{label(row)}</span>
            <div className="flex shrink-0 gap-1">
              <Button size="sm" variant="ghost" aria-label="수정" onClick={() => setEditing(row)}>
                <Pencil />
              </Button>
              <Button size="sm" variant="ghost" aria-label="삭제" disabled={busy} onClick={() => onDelete(row)}>
                <Trash2 />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <ItemSheet
          open
          onOpenChange={(v) => !v && setEditing(null)}
          title={editing === 'new' ? `${title} 추가` : `${title} 수정`}
          fields={fields}
          initial={editing === 'new' ? newItem : editing}
          onSubmit={onSave}
        />
      )}

      <Dialog open={trashOpen} onOpenChange={setTrashOpen}>
        <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>{title} 휴지통</DialogTitle>
            <DialogDescription>삭제한 항목을 복구할 수 있습니다.</DialogDescription>
          </DialogHeader>
          {trash.length === 0 ? (
            <p className="text-sm text-muted-foreground">비어 있습니다.</p>
          ) : (
            <ul className="space-y-1">
              {trash.map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate">{label(row)}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => run(`${endpoint}/${row.id}/restore`, 'POST', '복구했습니다')}
                  >
                    <RotateCcw /> 복구
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
