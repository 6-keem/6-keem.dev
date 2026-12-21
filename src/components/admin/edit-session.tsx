'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useSidebar } from '@/components/provider/SidebarProvider';
import { editableFields, toFormValues, validateFields, type FieldDef } from '@/lib/admin-fields';
import { adminRequest } from '@/lib/admin-client';
import { cn } from '@/lib/utils';

type Row = Record<string, unknown>;
type Values = Record<string, string>;

// Pending edits of one existing row, keyed by its item URL (PATCH/DELETE target).
type Update = { fields: FieldDef[]; row: Row; values: Values };
// A pending new item; `id` ("new:<n>") stands in for the URL until it is saved.
export type PendingItem = { id: string; endpoint: string; fields: FieldDef[]; values: Values };

type EditSession = {
  isAdmin: boolean;
  // Edit mode is on (the changes bar is open).
  editing: boolean;
  preview: boolean;
  // Show edit outlines and buttons: edit mode on and not previewing.
  chrome: boolean;
  // Number of pending changes.
  count: number;
  // `row` with its pending edits applied.
  read: (url: string, row: Row) => Row;
  // Stages one field of an existing row (`key` is the form key, e.g. "name_ko").
  setField: (url: string, fields: FieldDef[], row: Row, key: string, value: string) => void;
  // Stages a new item for POST {endpoint}.
  create: (endpoint: string, fields: FieldDef[], values: Values) => void;
  // Pending new items for `endpoint`, in the order they were added.
  created: (endpoint: string) => PendingItem[];
  // Stages (or un-stages) the soft delete of an item URL. For a pending new
  // item's id, removing just drops it.
  setRemoved: (url: string, removed: boolean) => void;
  isRemoved: (url: string) => boolean;
};

const NOT_ADMIN: EditSession = {
  isAdmin: false,
  editing: false,
  preview: false,
  chrome: false,
  count: 0,
  read: (_url, row) => row,
  setField: () => {},
  create: () => {},
  created: () => [],
  setRemoved: () => {},
  isRemoved: () => false,
};

const Context = createContext<EditSession>(NOT_ADMIN);

export const useEditSession = () => useContext(Context);

// Holds the admin's pending changes for one page. Nothing is sent until Save;
// components read pending values through useEditSession so the page shows the
// result right away. For visitors it renders only the children.
export function EditSessionProvider({ isAdmin, children }: { isAdmin: boolean; children: ReactNode }) {
  if (!isAdmin) return children;
  return <AdminEditSession>{children}</AdminEditSession>;
}

let nextId = 0;

function AdminEditSession({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { open: sidebarOpen } = useSidebar();
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updates, setUpdates] = useState<Record<string, Update>>({});
  const [creates, setCreates] = useState<PendingItem[]>([]);
  const [deletes, setDeletes] = useState<string[]>([]);
  const [confirming, setConfirming] = useState(false);

  const count = Object.keys(updates).length + creates.length + deletes.length;

  // Pending changes live only in this tab: warn before leaving the page.
  useEffect(() => {
    if (!count) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [count]);

  const session: EditSession = {
    isAdmin: true,
    editing,
    preview,
    chrome: editing && !preview,
    count,
    read: (url, row) => (updates[url] ? { ...row, ...updates[url].values } : row),
    setField: (url, fields, row, key, value) =>
      setUpdates((prev) => {
        const values = { ...prev[url]?.values, [key]: value };
        // Setting a field back to its saved value is not a change.
        if (value === (row[key] == null ? '' : String(row[key]))) delete values[key];
        const next = { ...prev };
        if (Object.keys(values).length) next[url] = { fields, row, values };
        else delete next[url];
        return next;
      }),
    create: (endpoint, fields, values) => setCreates((prev) => [...prev, { id: `new:${++nextId}`, endpoint, fields, values }]),
    created: (endpoint) => creates.filter((c) => c.endpoint === endpoint),
    setRemoved: (url, removed) => {
      if (url.startsWith('new:')) {
        if (removed) setCreates((prev) => prev.filter((c) => c.id !== url));
        return;
      }
      // A row that is going away needs no edits.
      if (removed) setUpdates(({ [url]: _, ...rest }) => rest);
      setDeletes((prev) => (removed ? (prev.includes(url) ? prev : [...prev, url]) : prev.filter((u) => u !== url)));
    },
    isRemoved: (url) => deletes.includes(url),
  };

  const discard = () => {
    setUpdates({});
    setCreates([]);
    setDeletes([]);
  };

  const close = () => {
    if (count && !confirm(`변경 ${count}개를 버릴까요?`)) return;
    discard();
    setPreview(false);
    setEditing(false);
  };

  // Sends every change: edits, then new items, then deletes (last, because a
  // delete may need a fresh sign-in). What fails stays pending. Pending
  // deletes are confirmed in a dialog first.
  const save = async (confirmed = false) => {
    const bodies = Object.entries(updates).map(([url, u]) => {
      const fields = editableFields(u.fields);
      return { url, body: { ...toFormValues(fields, u.row), ...u.values }, fields };
    });
    const errors = bodies.flatMap(({ body, fields }) => validateFields(body, fields).errors);
    if (errors.length) {
      toast.error(`입력 필요: ${errors.join(', ')}`);
      return;
    }
    if (deletes.length && !confirmed) {
      setConfirming(true);
      return;
    }

    setConfirming(false);
    setSaving(true);
    const failedUpdates: Record<string, Update> = {};
    for (const { url, body } of bodies) {
      if (!(await adminRequest(url, 'PATCH', body))) failedUpdates[url] = updates[url];
    }
    const failedCreates: PendingItem[] = [];
    for (const c of creates) {
      if (!(await adminRequest(c.endpoint, 'POST', c.values))) failedCreates.push(c);
    }
    const failedDeletes: string[] = [];
    for (const url of deletes) {
      if (!(await adminRequest(url, 'DELETE'))) failedDeletes.push(url);
    }
    setSaving(false);

    setUpdates(failedUpdates);
    setCreates(failedCreates);
    setDeletes(failedDeletes);
    router.refresh();

    const failed = Object.keys(failedUpdates).length + failedCreates.length + failedDeletes.length;
    if (failed) return;
    toast.success('저장했습니다');
    setPreview(false);
    setEditing(false);
  };

  return (
    <Context.Provider value={session}>
      {children}
      {/* Centered on the content, which the open sidebar pushes right (see Main). */}
      <div
        className={cn(
          'fixed right-0 bottom-6 z-40 flex justify-center px-4 transition-all duration-300 ease-in-out print:hidden',
          sidebarOpen ? 'left-48' : 'left-0'
        )}
      >
        {editing ? (
          <div className="flex h-[58px] items-center gap-2 rounded-full border bg-background/95 pl-4 pr-1.5 text-sm md:gap-3 md:pl-5 shadow-lg backdrop-blur-sm">
            <span className="tabular-nums text-muted-foreground">변경 {count}개</span>
            <div className="flex items-center gap-2">
              <Switch id="edit-preview" checked={preview} onCheckedChange={setPreview} />
              <Label htmlFor="edit-preview">미리보기</Label>
            </div>
            <Button size="sm" variant="ghost" className="h-11 rounded-full px-4 md:h-8 md:px-3" disabled={saving} onClick={close}>
              {count ? '취소' : '닫기'}
            </Button>
            <Button size="sm" className="h-11 rounded-full px-5 md:h-8 md:px-3" disabled={saving || !count} onClick={() => save()}>
              {saving ? '저장 중...' : '저장'}
            </Button>
          </div>
        ) : (
          <Button className="rounded-full shadow-lg" onClick={() => setEditing(true)}>
            <Pencil /> 편집
          </Button>
        )}
      </div>
      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>항목 {deletes.length}개를 삭제할까요?</DialogTitle>
            <DialogDescription>저장하면 휴지통으로 이동합니다. 휴지통에서 다시 복구할 수 있습니다.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:space-x-0">
            <Button variant="outline" onClick={() => setConfirming(false)}>
              취소
            </Button>
            <Button variant="destructive" onClick={() => save(true)}>
              삭제하고 저장
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Context.Provider>
  );
}
