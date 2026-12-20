'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, RotateCcw, Trash2, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import type { Locale } from '@/config/types';
import { localizedKey, type FieldDef } from '@/lib/admin-fields';
import { adminRequest } from '@/lib/admin-client';
import { cn } from '@/lib/utils';
import { useEditSession } from './edit-session';
import AddItemSheet from './AddItemSheet';
import ItemSheet from './ItemSheet';

type Row = Record<string, unknown>;

// One item of a list as the page shows it right now.
export type ListItem = {
  // Item URL (PATCH/DELETE), or the pending id ("new:<n>") of a new item.
  url: string;
  // The saved row (for a new item, its values).
  row: Row;
  // `row` with pending edits applied.
  value: Row;
  pending: boolean;
  removed: boolean;
};

const num = (v: unknown, empty = 0) => (v == null || v === '' ? empty : Number(v));

// Order of the lists sorted by sort_order, id (new items have no id yet: last).
export const bySortOrder = (a: Row, b: Row) =>
  num(a.sort_order) - num(b.sort_order) || num(a.id, Infinity) - num(b.id, Infinity);

// Saved rows of `endpoint` (item URL `${endpoint}/${id}`) with their pending
// edits, plus the pending new items, in `order`. Items staged for deletion are
// kept (marked) while editing and left out otherwise.
export function useItems(endpoint: string, rows: Row[], order: (a: Row, b: Row) => number): ListItem[] {
  const session = useEditSession();
  const items: ListItem[] = [
    ...rows.map((row) => {
      const url = `${endpoint}/${row.id}`;
      return { url, row, value: session.read(url, row), pending: false, removed: session.isRemoved(url) };
    }),
    ...session.created(endpoint).map((c) => ({ url: c.id, row: c.values, value: c.values, pending: true, removed: false })),
  ];
  return items.filter((i) => session.chrome || !i.removed).sort((a, b) => order(a.value, b.value));
}

// The fields as edited on one locale's page: a localized field becomes the
// single (required) field of that locale.
const localeFields = (fields: FieldDef[], locale: Locale): FieldDef[] =>
  fields.map((f) =>
    f.localized
      ? { ...f, name: localizedKey(f.name, locale), label: `${f.label} (${locale.toUpperCase()})`, localized: false, required: true }
      : f
  );

// Item buttons: a muted icon with no border or fill until hovered.
const iconButton = 'size-6 rounded-full text-muted-foreground';

type ToolsProps = {
  url: string;
  row: Row;
  fields: FieldDef[];
  title: string;
  locale: Locale;
  removable?: boolean;
  className?: string;
};

// Edit-mode buttons of one item: a sheet with every field (for this locale)
// for what is not edited inline, and a delete toggle. Both only stage changes.
export function ItemTools({ url, row, fields, title, locale, removable = true, className }: ToolsProps) {
  const session = useEditSession();
  const [open, setOpen] = useState(false);
  if (!session.chrome) return null;

  const pending = url.startsWith('new:');
  const removed = session.isRemoved(url);
  // Keep clicks from following a surrounding link or opening a dialog.
  const guard = (fn: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };

  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1 align-middle no-underline print:hidden', className)}>
      {!pending && !removed && (
        <Button size="icon" variant="ghost" className={iconButton} aria-label={`${title} 수정`} onClick={guard(() => setOpen(true))}>
          <Pencil className="size-3" />
        </Button>
      )}
      {removable && (
        <Button
          size="icon"
          variant="ghost"
          className={cn(iconButton, !removed && 'hover:bg-destructive hover:text-destructive-foreground')}
          aria-label={removed ? '삭제 취소' : `${title} 삭제`}
          onClick={guard(() => session.setRemoved(url, !removed))}
        >
          {removed ? <Undo2 className="size-3" /> : <Trash2 className="size-3" />}
        </Button>
      )}
      {open && (
        <ItemSheet
          open
          onOpenChange={setOpen}
          title={`${title} 수정`}
          fields={localeFields(fields, locale)}
          initial={session.read(url, row)}
          submitLabel="적용"
          onSubmit={(values) => {
            for (const [key, value] of Object.entries(values)) session.setField(url, fields, row, key, value);
            return true;
          }}
        />
      )}
    </span>
  );
}

// Pill buttons of a list's add/trash row.
const sectionButton = 'h-10 rounded-full px-[18px] text-sm font-semibold shadow-none';

type SectionToolsProps = {
  title: string;
  // Collection URL: POST {endpoint}, POST {endpoint}/{id}/restore.
  endpoint: string;
  fields: FieldDef[];
  labelKey: string;
  trash: ({ id: number } & Row)[];
  initial?: Row;
  className?: string;
};

// Edit-mode buttons of a list: add an item (staged) and the trash, where
// deleted items are restored right away. The trash button shows only when the
// trash has items.
export function SectionTools({ title, endpoint, fields, labelKey, trash, initial, className }: SectionToolsProps) {
  const session = useEditSession();
  const router = useRouter();
  const [trashOpen, setTrashOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!session.chrome) return null;

  const restore = async (id: number) => {
    setBusy(true);
    const ok = await adminRequest(`${endpoint}/${id}/restore`, 'POST');
    setBusy(false);
    if (!ok) return;
    toast.success('복구했습니다');
    router.refresh();
  };

  return (
    <div className={cn('mt-2 flex flex-wrap gap-2 print:hidden', className)}>
      <AddItemSheet
        endpoint={endpoint}
        fields={fields}
        title={`${title} 추가`}
        initial={initial}
        className={cn(sectionButton, 'border-dashed border-muted-foreground/60 bg-transparent font-medium')}
      />
      {trash.length > 0 && (
        <Button size="sm" variant="outline" className={sectionButton} onClick={() => setTrashOpen(true)}>
          <Trash2 /> 휴지통 ({trash.length})
        </Button>
      )}
      <Sheet open={trashOpen} onOpenChange={setTrashOpen}>
        <SheetContent className="flex w-full flex-col sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{title} 휴지통</SheetTitle>
            <SheetDescription>삭제한 항목을 바로 복구합니다.</SheetDescription>
          </SheetHeader>
          {trash.length === 0 ? (
            <p className="text-sm text-muted-foreground">비어 있습니다.</p>
          ) : (
            <ul className="-mx-6 flex-1 space-y-1 overflow-y-auto px-6">
              {trash.map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate">{String(row[labelKey] ?? `#${row.id}`)}</span>
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => restore(row.id)}>
                    <RotateCcw /> 복구
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
