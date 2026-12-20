'use client';

import { useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LOCALES, isIsoDate, localizedKey, type FieldDef } from '@/lib/admin-fields';
import { cn } from '@/lib/utils';
import DateEditor from './DateEditor';
import { useEditSession } from './edit-session';

const INPUT_CLASS = 'text-base font-normal text-foreground';
// The inline textarea looks like the outlined text it replaces, so opening it
// does not move anything.
const TEXTAREA_CLASS =
  'min-h-0 resize-none overflow-hidden rounded-sm border-0 bg-transparent p-0 shadow-none font-[inherit] text-[length:inherit] leading-[inherit] text-inherit md:text-[length:inherit] outline-solid outline-1 outline-offset-2 outline-primary focus-visible:outline-solid focus-visible:ring-0';

type Props = {
  // Item URL the row is saved to (PATCH).
  url: string;
  fields: FieldDef[];
  row: Record<string, unknown>;
  // Form key of the field, e.g. localizedKey('name', locale): on a locale's
  // page only that locale's value is edited inline.
  field: string;
  multiline?: boolean;
  // Applied to the outlined text and, for multiline, to the textarea too.
  className?: string;
  // Shown in edit mode in place of the raw value (e.g. rendered markdown).
  children?: ReactNode;
};

// Text of one field. In edit mode it is outlined and turns into an input on
// click; the edit is staged in the edit session, not saved. Visitors (and the
// preview) get the plain text only.
export default function EditableText({ url, fields, row, field, multiline, className, children }: Props) {
  const session = useEditSession();
  const [open, setOpen] = useState(false);
  // Set once the input is done, so a blur fired while it unmounts is ignored.
  const done = useRef(false);
  const raw = session.read(url, row)[field];
  const value = raw == null ? '' : String(raw);

  if (!session.chrome) return value;

  const def = fields.find((f) => f.name === field || (f.localized && LOCALES.some((l) => localizedKey(f.name, l) === field)));
  const changed = value !== (row[field] == null ? '' : String(row[field]));
  const date = def?.kind === 'date';

  // `invalid`: a date input holding a partial or impossible date (its value is then '').
  const commit = (next: string, invalid = false) => {
    if (done.current) return;
    done.current = true;
    setOpen(false);
    if (date && (invalid || (next && !isIsoDate(next)))) {
      toast.error(`${def.label}: 올바른 날짜가 아닙니다`);
      return;
    }
    if (!next.trim() && (def?.localized || def?.required)) {
      toast.error(`${def.label}: 비워둘 수 없습니다`);
      return;
    }
    session.setField(url, fields, row, field, next);
  };

  const start = () => {
    done.current = false;
    setOpen(true);
  };

  // Keep clicks from following a surrounding link or opening a dialog.
  const stop = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      done.current = true;
      setOpen(false);
    } else if (e.key === 'Enter' && (!multiline || e.metaKey || e.ctrlKey)) commit(e.currentTarget.value, e.currentTarget.validity.badInput);
  };

  const spanClass = cn(
    'cursor-text rounded-sm outline outline-1 outline-offset-2 transition-colors hover:bg-primary/5',
    changed ? 'outline-amber-500' : 'outline-primary/30 hover:outline-primary',
    !value && 'inline-block min-w-16 italic text-muted-foreground',
    className
  );

  if (open && date) {
    return (
      <DateEditor
        value={value}
        label={def?.label ?? field}
        className={spanClass}
        onDone={(next) => {
          if (next !== null) return commit(next);
          done.current = true;
          setOpen(false);
        }}
      />
    );
  }

  if (open) {
    const props = {
      autoFocus: true,
      defaultValue: value,
      'aria-label': def?.label ?? field,
      onClick: stop,
      onKeyDown,
      onBlur: (e: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => commit(e.currentTarget.value, e.currentTarget.validity.badInput),
      className: INPUT_CLASS,
    };
    if (!multiline) return <Input {...props} />;
    return (
      <Textarea
        {...props}
        ref={fitHeight}
        rows={1}
        onInput={(e) => fitHeight(e.currentTarget)}
        className={cn(TEXTAREA_CLASS, className)}
      />
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      title={def?.label}
      onClick={(e) => {
        stop(e);
        start();
      }}
      onKeyDown={(e) => e.key === 'Enter' && start()}
      className={spanClass}
    >
      {value ? (children ?? value) : def?.label}
    </span>
  );
}

// Grow a textarea to its content so it never scrolls inside.
function fitHeight(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
}
