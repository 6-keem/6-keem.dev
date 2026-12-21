'use client';

import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LOCALES, isIsoDate, localizedKey, type FieldDef } from '@/lib/admin-fields';
import { cn } from '@/lib/utils';
import { htmlToMarkdown, placeCaret } from './rich-text';
import { useEditSession } from './edit-session';

const DateEditor = lazy(() => import('./DateEditor'));

const INPUT_CLASS = 'text-base font-normal text-foreground focus-visible:ring-foreground';
// The inline textarea looks like the outlined text it replaces, so opening it
// does not move anything.
const TEXTAREA_CLASS =
  'min-h-0 resize-none overflow-hidden rounded-sm border-0 bg-transparent p-0 shadow-none font-[inherit] text-[length:inherit] leading-[inherit] text-inherit md:text-[length:inherit] outline-solid outline-1 outline-offset-2 outline-foreground focus-visible:outline-solid focus-visible:ring-0';

// Quiet fields look like plain text until hovered or selected. The box is the
// same while editing, so opening one moves nothing.
const QUIET_CLASS = '-mx-2 block min-h-8 rounded-sm px-2 py-1.5';
// iOS zooms into focused text smaller than 16px.
const QUIET_TEXTAREA_CLASS = 'bg-secondary outline-offset-0 text-start pointer-coarse:text-[length:max(16px,1em)]';

type Props = {
  // Item URL the row is saved to (PATCH).
  url: string;
  fields: FieldDef[];
  row: Record<string, unknown>;
  // Form key of the field, e.g. localizedKey('name', locale): on a locale's
  // page only that locale's value is edited inline.
  field: string;
  multiline?: boolean;
  // Edit the rendered children in place (bold and paragraphs) instead of the
  // markdown source, so clicking does not change what is shown.
  rich?: boolean;
  // Plain-looking text (no outline until hover or select) edited in place.
  quiet?: boolean;
  // Shown when the value is empty (default: the field's label).
  placeholder?: string;
  // Enter was pressed and the text kept (lists: adds the next line).
  onEnter?: () => void;
  // The field was left empty (lists: drops a new line).
  onEmpty?: () => void;
  // Applied to the outlined text and, for multiline, to the textarea too.
  className?: string;
  // Shown in edit mode in place of the raw value (e.g. rendered markdown).
  children?: ReactNode;
};

// Text of one field. In edit mode it is outlined and turns into an input on
// click; the edit is staged in the edit session, not saved. Visitors (and the
// preview) get the plain text only.
export default function EditableText({ url, fields, row, field, multiline, rich, quiet, placeholder, onEnter, onEmpty, className, children }: Props) {
  const session = useEditSession();
  const [open, setOpen] = useState(false);
  // Set once the input is done, so a blur fired while it unmounts is ignored.
  const done = useRef(false);
  // Width of the text when it was clicked: the textarea keeps it, since a
  // parent sized by its content gives `w-full` nothing to fill.
  const [width, setWidth] = useState<number>();
  // Rich mode: the rendered HTML and click point the editor starts from.
  const [richStart, setRichStart] = useState<{ html: string; point?: { x: number; y: number } }>();
  // Rich mode: markdown of the editor as it opened, to tell a real edit from
  // a round trip that only reformats.
  const richBase = useRef('');
  // The field was closed with the keyboard: its text takes focus back, as
  // the input that had it is gone. A blur or click away leaves focus alone.
  const spanRef = useRef<HTMLSpanElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (open || !refocus.current) return;
    refocus.current = false;
    spanRef.current?.focus();
  }, [open]);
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
    // A quiet one-line field opens a textarea so it can wrap: pasted line breaks become spaces.
    if (quiet && !multiline && !rich) next = next.replace(/\s*\n\s*/g, ' ');
    if (date && (invalid || (next && !isIsoDate(next)))) {
      toast.error(`${def.label}: 올바른 날짜가 아닙니다`);
      return;
    }
    // Nothing typed into a blank: it stays blank.
    if (!next.trim() && !value) {
      onEmpty?.();
      return;
    }
    if (!next.trim() && (def?.localized || def?.required)) {
      toast.error(`${def.label}: 비워둘 수 없습니다`);
      return;
    }
    session.setField(url, fields, row, field, next);
    return true;
  };

  const start = (el: HTMLElement, point?: { x: number; y: number }) => {
    setWidth(el.getBoundingClientRect().width);
    if (rich) setRichStart({ html: value ? el.innerHTML : '', point });
    done.current = false;
    setOpen(true);
  };

  // Keep clicks from following a surrounding link or opening a dialog.
  const stop = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (isComposing(e)) return;
    if (e.key === 'Escape') {
      done.current = true;
      refocus.current = !!value;
      setOpen(false);
      if (!value) onEmpty?.();
    } else if (e.key === 'Enter' && (!multiline || e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      refocus.current = !onEnter;
      if (commit(e.currentTarget.value, e.currentTarget.validity.badInput)) onEnter?.();
    }
  };

  const spanClass = quiet
    ? cn(
        QUIET_CLASS,
        'cursor-text outline-foreground transition-colors hover:bg-secondary focus-visible:outline-1',
        !value && 'text-muted-foreground opacity-55',
        className
      )
    : cn(
        'cursor-text rounded-sm outline outline-1 outline-offset-2 transition-colors hover:bg-primary/5',
        changed ? 'outline-amber-500' : 'outline-primary/30 hover:outline-primary',
        !value && 'inline-block min-w-16 italic text-muted-foreground',
        className
      );

  if (open && date) {
    return (
      // The same text in the same box until the editor's code has loaded.
      <Suspense fallback={<span className={cn(spanClass, quiet && 'bg-secondary outline-solid outline-1')}>{value || (def?.label ?? field)}</span>}>
        <DateEditor
          value={value}
          label={def?.label ?? field}
          className={cn(spanClass, quiet && 'bg-secondary outline-solid outline-1')}
          onDone={(next) => {
            if (next !== null) return commit(next);
            done.current = true;
            setOpen(false);
          }}
        />
      </Suspense>
    );
  }

  if (open && rich) {
    const init = (el: HTMLElement | null) => {
      if (!el || el.dataset.ready) return;
      el.dataset.ready = '1';
      el.innerHTML = richStart?.html ?? '';
      richBase.current = htmlToMarkdown(el);
      el.focus();
      placeCaret(el, richStart?.point);
    };
    const finish = (el: HTMLElement) => {
      const next = htmlToMarkdown(el);
      commit(next === richBase.current ? value : next);
    };
    return (
      <span
        // Its own element: React must not reuse this hand-edited DOM for the
        // text shown afterwards.
        key="rich-editor"
        ref={init}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline
        aria-label={def?.label ?? field}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            done.current = true;
            refocus.current = true;
            setOpen(false);
          } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            refocus.current = true;
            finish(e.currentTarget);
          }
        }}
        // Pasted text comes in plain, so no outside markup gets in.
        onPaste={(e) => {
          e.preventDefault();
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
        }}
        onBlur={(e) => finish(e.currentTarget)}
        className={cn(spanClass, 'outline-foreground hover:bg-transparent focus:outline-solid focus-visible:outline-foreground')}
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
    if (!multiline && !quiet) return <Input {...props} />;
    return (
      <Textarea
        {...props}
        ref={fitHeight}
        rows={1}
        // A short value (e.g. "현재") still leaves room to type.
        style={{ width: quiet && width ? Math.max(width, 96) : width }}
        onInput={(e) => fitHeight(e.currentTarget)}
        className={cn(TEXTAREA_CLASS, quiet && [QUIET_CLASS, QUIET_TEXTAREA_CLASS], className)}
      />
    );
  }

  return (
    <span
      ref={spanRef}
      role="button"
      tabIndex={0}
      title={def?.label}
      data-field={`${url}:${field}`}
      onClick={(e) => {
        stop(e);
        start(e.currentTarget, { x: e.clientX, y: e.clientY });
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter') return;
        // Or the key would also type a line break into the field it opens.
        e.preventDefault();
        start(e.currentTarget);
      }}
      className={spanClass}
    >
      {value ? (children ?? value) : (placeholder ?? def?.label)}
    </span>
  );
}

// Enter that ends a Korean or Japanese IME composition is not a real Enter.
// (Safari reports it after the composition has ended, as key code 229.)
export const isComposing = (e: KeyboardEvent) => e.nativeEvent.isComposing || e.keyCode === 229;

// Grow a textarea to its content so it never scrolls inside.
function fitHeight(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
}
