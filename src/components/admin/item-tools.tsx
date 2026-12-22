'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronUp, Pencil, RotateCcw, Trash2, Undo2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LANGUAGES } from '@/config/nav-text';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Locale } from '@/config/types';
import { missingLocales, type FieldDef } from '@/lib/admin-fields';
import { adminRequest } from '@/lib/admin-client';
import { cn } from '@/lib/utils';
import { useEditSession } from './edit-session';
import AddItemDialog from './AddItemDialog';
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
export const bySortOrder = (a: Row, b: Row) => num(a.sort_order) - num(b.sort_order) || num(a.id, Infinity) - num(b.id, Infinity);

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

// Item buttons: a muted icon with no border or fill until hovered.
const iconButton = 'size-6 rounded-full text-muted-foreground';

// Quiet x that removes something; an undo arrow once it is staged as removed.
export function RemoveButton({ label, removed, onClick }: { label: string; removed?: boolean; onClick: () => void }) {
  return (
    <Button
      size="icon"
      variant="ghost"
      // 20px to look at, 28px to hit.
      className={cn(iconButton, 'relative size-5 shrink-0 [&_svg]:size-3 after:absolute after:-inset-1 print:hidden')}
      aria-label={removed ? `${label} 삭제 취소` : `${label} 삭제`}
      onClick={onClick}
    >
      {removed ? <Undo2 className="size-3" /> : <X className="size-3" />}
    </Button>
  );
}

// Swaps `item` with its neighbour (`step` -1 up, +1 down) in `group` (the
// visible items of one list, in order) by staging their sort_order. Items with
// the same order are renumbered, so the swap is always visible.
function moveItem(session: ReturnType<typeof useEditSession>, group: ListItem[], item: ListItem, step: number, fields: FieldDef[]) {
  const from = group.findIndex((i) => i.url === item.url);
  const to = from + step;
  if (from < 0 || to < 0 || to >= group.length) return;
  const next = [...group];
  [next[from], next[to]] = [next[to], next[from]];
  const a = num(group[from].value.sort_order);
  const b = num(group[to].value.sort_order);
  // Distinct orders trade places; otherwise the group is numbered from its lowest.
  const orders =
    a !== b
      ? new Map([
          [group[from].url, b],
          [group[to].url, a],
        ])
      : new Map(next.map((i, n) => [i.url, Math.min(...group.map((g) => num(g.value.sort_order))) + n]));
  for (const i of group) {
    const order = orders.get(i.url);
    if (order !== undefined && order !== num(i.value.sort_order)) session.setField(i.url, fields, i.row, 'sort_order', String(order));
  }
}

type ToolsProps = {
  url: string;
  row: Row;
  fields: FieldDef[];
  title: string;
  locale: Locale;
  removable?: boolean;
  // Show the pencil (default). Off for rows whose fields are all edited inline.
  pencil?: boolean;
  // The visible items of this item's list or group, in order: shows move up /
  // down buttons that swap sort_order with the neighbour.
  move?: ListItem[];
  // Chips and pills: this text opens the sheet instead of a pencil.
  label?: string;
  className?: string;
};

// Edit-mode buttons of one item: a sheet with every field (for this locale)
// for what is not edited inline, and a delete toggle. Both only stage changes.
// In a list row the pencil shows when the row (`group/item`) is hovered or
// focused.
export function ItemTools({ url, row, fields, title, locale, removable = true, pencil = true, move, label, className }: ToolsProps) {
  const session = useEditSession();
  const [open, setOpen] = useState(false);
  // Language tab the sheet opens on.
  const [start, setStart] = useState(locale);
  if (!session.chrome) return null;

  const removed = session.isRemoved(url);
  const editable = !removed;
  // Languages with a blank text, counting unsaved edits.
  const missing = removed ? [] : missingLocales(fields, session.read(url, row));
  const missingCodes = missing.map((m) => LANGUAGES.find((l) => l.locale === m)?.code).join(', ');

  return (
    <span className={cn('relative inline-flex shrink-0 items-center gap-1 print:hidden', className)}>
      {label !== undefined &&
        (editable ? (
          <button
            type="button"
            data-edit={url}
            aria-label={`${title} 수정`}
            className="hover:underline"
            onClick={() => {
              setStart(locale);
              setOpen(true);
            }}
          >
            {label}
          </button>
        ) : (
          label
        ))}
      {label === undefined && editable && pencil && (
        <Button
          size="icon"
          variant="ghost"
          data-edit={url}
          className={cn(
            iconButton,
            removable &&
              'absolute right-full size-4 opacity-0 [&_svg]:size-3 focus-visible:opacity-100 group-focus-within/item:opacity-100 group-hover/item:opacity-100'
          )}
          aria-label={`${title} 수정`}
          onClick={() => {
            setStart(locale);
            setOpen(true);
          }}
        >
          <Pencil className="size-3" />
        </Button>
      )}
      {move && editable && (
        <span className="absolute right-full flex items-center opacity-0 focus-within:opacity-100 group-focus-within/item:opacity-100 group-hover/item:opacity-100">
          {[-1, 1].map((step) => {
            const index = move.findIndex((i) => i.url === url);
            const item = move[index];
            const Icon = step < 0 ? ChevronUp : ChevronDown;
            return (
              <Button
                key={step}
                size="icon"
                variant="ghost"
                className={cn(iconButton, 'size-4 [&_svg]:size-3')}
                aria-label={`${title} ${step < 0 ? '위로' : '아래로'} 이동`}
                disabled={index < 0 || index + step < 0 || index + step >= move.length}
                onClick={() => moveItem(session, move, item, step, fields)}
              >
                <Icon />
              </Button>
            );
          })}
        </span>
      )}
      {removable && <RemoveButton label={title} removed={removed} onClick={() => session.setRemoved(url, !removed)} />}
      {missing.length > 0 && (
        // Out of the flow (after the x), so it never moves the item. The
        // button is 16px with a 28px hit area; the dot inside is 6px.
        <button
          type="button"
          aria-label={`빈 칸: ${missingCodes} — 수정`}
          title={`빈 칸: ${missingCodes} — 수정`}
          className="absolute left-full top-1/2 grid size-4 -translate-y-1/2 place-items-center rounded-full outline-none after:absolute after:-inset-1.5 after:rounded-full focus-visible:ring-1 focus-visible:ring-ring"
          onClick={() => {
            setStart(missing[0]);
            setOpen(true);
          }}
        >
          <span className="size-1.5 rounded-full bg-red-500" />
        </button>
      )}
      {open && (
        <ItemSheet
          open
          onOpenChange={setOpen}
          title={`${title} 수정`}
          fields={fields}
          locale={start}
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
const sectionButton = 'h-8 rounded-full px-3 text-sm shadow-none';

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
      <AddItemDialog
        endpoint={endpoint}
        fields={fields}
        name={title}
        initial={initial}
        className={cn(sectionButton, 'border-dashed border-muted-foreground/60 bg-transparent')}
      />
      {trash.length > 0 && (
        <Button size="sm" variant="outline" className={sectionButton} onClick={() => setTrashOpen(true)}>
          <Trash2 /> 휴지통 ({trash.length})
        </Button>
      )}
      <Dialog open={trashOpen} onOpenChange={setTrashOpen}>
        <DialogContent className="flex max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md flex-col rounded-lg">
          <DialogHeader>
            <DialogTitle>{title} 휴지통</DialogTitle>
            <DialogDescription>삭제한 항목을 바로 복구합니다.</DialogDescription>
          </DialogHeader>
          {trash.length === 0 ? (
            <p className="text-sm text-muted-foreground">비어 있습니다.</p>
          ) : (
            <ul className="-mx-6 min-h-0 flex-1 space-y-1 overflow-y-auto px-6">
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
        </DialogContent>
      </Dialog>
    </div>
  );
}
