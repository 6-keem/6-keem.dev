'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { editableFields, toFormValues, validateFields, type FieldDef } from '@/lib/admin-fields';
import { adminRequest } from '@/lib/admin-client';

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
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updates, setUpdates] = useState<Record<string, Update>>({});
  const [creates, setCreates] = useState<PendingItem[]>([]);
  const [deletes, setDeletes] = useState<string[]>([]);
  const [confirming, setConfirming] = useState(false);
  const deleteRef = useRef<HTMLButtonElement>(null);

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
      {/* Sticky, so it stops above the footer; the negative margin reaches into Main's bottom padding. */}
      <div className="pointer-events-none sticky bottom-6 z-40 -mb-6 flex justify-center px-3 *:pointer-events-auto print:hidden">
        {editing ? (
          <div className="flex h-[58px] items-center gap-1 rounded-full border bg-card pl-3.5 pr-1.5 text-sm whitespace-nowrap shadow-md md:gap-4 md:pl-[22px] md:pr-2">
            <span className="tabular-nums text-muted-foreground">변경 {count}개</span>
            <div className="flex items-center gap-2">
              <Switch id="edit-preview" checked={preview} onCheckedChange={setPreview} />
              <Label htmlFor="edit-preview">미리보기</Label>
            </div>
            <span className="hidden h-6 w-px bg-border md:block" />
            <Button size="sm" variant="ghost" className="h-11 rounded-full px-2.5 text-sm md:h-10 md:px-4" disabled={saving} onClick={close}>
              닫기
            </Button>
            <Button size="sm" className="h-11 rounded-full px-3.5 text-sm font-semibold shadow-none md:h-10 md:px-5" disabled={saving || !count} onClick={() => save()}>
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
        <DialogContent
          className="gap-6 border-0 bg-card max-sm:h-dvh max-sm:max-w-none max-sm:content-start sm:max-w-[360px] [&>button]:top-[30px] [&>button]:right-6 [&>button]:grid [&>button]:size-5 [&>button]:place-items-center [&>button]:rounded-full [&>button]:text-muted-foreground [&>button]:opacity-100"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            deleteRef.current?.focus();
          }}
        >
          <DialogHeader className="space-y-2 text-left">
            <DialogTitle className="pr-7 text-base leading-6 font-normal tracking-normal">항목 {deletes.length}개를 삭제할까요?</DialogTitle>
            <DialogDescription>저장하면 휴지통으로 이동합니다. 휴지통에서 다시 복구할 수 있습니다.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2 sm:space-x-0">
            <Button variant="secondary" className="shadow-none" onClick={() => setConfirming(false)}>
              취소
            </Button>
            <Button ref={deleteRef} variant="destructive" className="shadow-none" onClick={() => save(true)}>
              삭제하고 저장
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Context.Provider>
  );
}
