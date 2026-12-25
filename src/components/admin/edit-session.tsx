'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Eye, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import ConfirmDialog from './ConfirmDialog';
import Dock, { DockSeparator } from './Dock';
import { editableFields, LOCALES, localizedKey, toFormValues, validateFields, type FieldDef } from '@/lib/admin-fields';
import type { Locale } from '@/config/types';
import { LANGUAGES } from '@/config/nav-text';
import { adminRequest } from '@/lib/admin-client';
import { cn } from '@/lib/utils';

type Row = Record<string, unknown>;
type Values = Record<string, string>;

// Pending edits of one existing row, keyed by its item URL (PATCH/DELETE target).
type Update = { fields: FieldDef[]; row: Row; values: Values };
// A pending new item; `id` ("new:<n>") stands in for the URL until it is saved.
export type PendingItem = { id: string; endpoint: string; fields: FieldDef[]; values: Values; name?: string };
// A saved item of the page, to check for blanks.
export type SavedItem = { url: string; fields: FieldDef[]; row: Row; name: string };
// A localized field that has no text in `locale`. `changed`: its item is part of
// what Save sends.
type Blank = { locale: Locale; id: string; key: string; label: string; changed: boolean };

type EditSession = {
  isAdmin: boolean;
  // Edit mode is on (the changes bar is open).
  editing: boolean;
  preview: boolean;
  // Show edit outlines and buttons: edit mode on and not previewing.
  chrome: boolean;
  // Language being edited, on pages whose content is localized. It starts as the
  // page's language and changes in the bar, without leaving the page.
  locale?: Locale;
  // Number of pending changes.
  count: number;
  // Marks work in progress outside the session (e.g. an uploaded photo with
  // typed details) so that leaving or closing asks first. `id` names the work.
  hold: (id: string, on: boolean) => void;
  // `row` with its pending edits applied.
  read: (url: string, row: Row) => Row;
  // Stages one field of a row (`key` is the form key, e.g. "name_ko").
  setField: (url: string, fields: FieldDef[], row: Row, key: string, value: string) => void;
  // Stages a new item for POST {endpoint} and returns its id; `name` says what
  // it is ("경력").
  create: (endpoint: string, fields: FieldDef[], values: Values, name?: string) => string;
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
  hold: () => {},
  read: (_url, row) => row,
  setField: () => {},
  create: () => '',
  created: () => [],
  setRemoved: () => {},
  isRemoved: () => false,
};

const Context = createContext<EditSession>(NOT_ADMIN);

export const useEditSession = () => useContext(Context);

type ProviderProps = {
  children: ReactNode;
  // The page's language, when its content is edited per language.
  locale?: Locale;
  // With `locale`: every saved item, for the count of blanks per language.
  saved?: SavedItem[];
};

// Holds the admin's pending changes for one page. Nothing is sent until Save;
// components read pending values through useEditSession so the page shows the
// result right away. For visitors it renders only the children.
export function EditSessionProvider({ isAdmin, ...props }: ProviderProps & { isAdmin: boolean }) {
  if (!isAdmin) return props.children;
  return <AdminEditSession {...props} />;
}

// In the order the forms and validation use (KO, EN, JA).
const EDIT_LANGUAGES = LANGUAGES.toSorted((a, b) => LOCALES.indexOf(a.locale) - LOCALES.indexOf(b.locale));

let nextId = 0;

// Set by the mounted session: runs `go` at once, or after the admin confirms
// leaving the pending changes behind.
let guard: ((go: () => void, cancel?: () => void) => void) | null = null;

// Wrap in-app navigation that is not a plain link (e.g. router.push).
export const guardNavigation = (go: () => void) => (guard ? guard(go) : go());

// Opens a field for typing: in place, or in the item's sheet when it is not
// edited in place.
export function openField(id: string, key: string) {
  const el =
    document.querySelector<HTMLElement>(`[data-field="${id}:${key}"]`) ?? document.querySelector<HTMLElement>(`[data-edit="${id}"]`);
  el?.scrollIntoView({ block: 'center' });
  el?.click();
}

function AdminEditSession({ children, locale: pageLocale, saved = [] }: ProviderProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updates, setUpdates] = useState<Record<string, Update>>({});
  const [creates, setCreates] = useState<PendingItem[]>([]);
  const [deletes, setDeletes] = useState<string[]>([]);
  const [confirming, setConfirming] = useState(false);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const confirmOpener = useRef<HTMLElement | null>(null);
  // The bar's button swaps with "편집": focus follows it, not the page's top.
  const dockRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  useEffect(() => {
    if (editing === wasEditing.current) return;
    wasEditing.current = editing;
    // A minimized dock has only its round button, which then takes the focus.
    const root = (editing ? barRef : editRef).current ?? dockRef.current;
    const buttons = root?.matches('button') ? [root] : Array.from(root?.querySelectorAll('button') ?? []);
    buttons.find((button) => button.checkVisibility())?.focus();
  }, [editing]);
  const [locale, setLocale] = useState(pageLocale);
  const [blocked, setBlocked] = useState(false);
  const [holds, setHolds] = useState<string[]>([]);
  const [closing, setClosing] = useState(false);
  // Leaving the page with changes pending: what to do once confirmed.
  const [leaving, setLeaving] = useState<{ go: () => void; cancel?: () => void } | null>(null);
  // The blank picked in the blocked dialog, opened once the dialog is gone.
  const target = useRef<Blank | null>(null);

  const hold = useCallback(
    (id: string, on: boolean) => setHolds((prev) => (prev.includes(id) === on ? prev : on ? [...prev, id] : prev.filter((h) => h !== id))),
    []
  );

  const count = Object.keys(updates).length + creates.length + deletes.length;
  // Everything that would be lost by leaving: staged changes and work in progress.
  const pending = count + holds.length;

  // What is missing per language, in the saved items (with their edits) and the
  // new ones, which are added in one language at a time.
  const blanks: Blank[] = [
    ...saved
      .filter(({ url }) => !deletes.includes(url))
      .map(({ url, row, ...item }) => ({ ...item, id: url, values: { ...row, ...updates[url]?.values }, changed: url in updates })),
    ...(pageLocale ? creates.map((c) => ({ ...c, changed: true })) : []),
  ].flatMap(({ id, fields, values, name, changed }: { id: string; fields: FieldDef[]; values: Row; name?: string; changed: boolean }) =>
    fields
      .filter((f) => f.localized)
      .flatMap((f) =>
        LOCALES.map((l) => ({ locale: l, id, key: localizedKey(f.name, l), label: `${name} · ${f.label}`, changed })).filter(
          (blank) => !String(values[blank.key] ?? '').trim()
        )
      )
  );
  const blocking = blanks.filter((b) => b.changed);

  // Pending changes live only in this tab: warn before leaving the page.
  useEffect(() => {
    if (!pending) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [pending]);

  // The same for in-app navigation: links, router.push and the back button.
  useEffect(() => {
    if (!pending) return;
    guard = (go, cancel) => setLeaving({ go, cancel });

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a || (a.getAttribute('target') ?? '_self') !== '_self' || a.hasAttribute('download')) return;
      const url = new URL((a as HTMLAnchorElement).href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      e.preventDefault();
      e.stopPropagation();
      setLeaving({ go: () => router.push(url.pathname + url.search + url.hash) });
    };
    document.addEventListener('click', onClick, true);

    // Back cannot be cancelled, so keep one extra history entry on top: going
    // back lands on the page itself, which stays put until the admin agrees.
    const pushEntry = () => history.pushState({ ...history.state, editGuard: true }, '');
    if (!history.state?.editGuard) pushEntry();
    const onPopState = (e: PopStateEvent) => {
      if (history.state?.editGuard) return;
      e.stopImmediatePropagation();
      setLeaving({
        go: () => {
          window.removeEventListener('popstate', onPopState, true);
          history.back();
        },
        cancel: pushEntry,
      });
    };
    window.addEventListener('popstate', onPopState, true);

    return () => {
      guard = null;
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPopState, true);
    };
  }, [pending, router]);

  const session: EditSession = {
    isAdmin: true,
    editing,
    preview,
    chrome: editing && !preview,
    locale,
    count,
    hold,
    read: (url, row) => (updates[url] ? { ...row, ...updates[url].values } : row),
    setField: (url, fields, row, key, value) => {
      if (url.startsWith('new:')) {
        setCreates((prev) => prev.map((c) => (c.id === url ? { ...c, values: { ...c.values, [key]: value } } : c)));
        return;
      }
      setUpdates((prev) => {
        const values = { ...prev[url]?.values, [key]: value };
        // Setting a field back to its saved value is not a change.
        if (value === (row[key] == null ? '' : String(row[key]))) delete values[key];
        const next = { ...prev };
        if (Object.keys(values).length) next[url] = { fields, row, values };
        else delete next[url];
        return next;
      });
    },
    create: (endpoint, fields, values, name) => {
      const id = `new:${++nextId}`;
      setCreates((prev) => [...prev, { id, endpoint, fields, values, name }]);
      return id;
    },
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

  const stay = () => {
    leaving?.cancel?.();
    setLeaving(null);
  };

  const finish = () => {
    setPreview(false);
    setEditing(false);
    setLocale(pageLocale);
  };

  const discardAndFinish = () => {
    discard();
    finish();
  };

  const close = () => {
    if (pending) setClosing(true);
    else discardAndFinish();
  };

  // Sends every change: edits, then new items, then deletes (last, because a
  // delete may need a fresh sign-in). What fails stays pending. Pending
  // deletes are confirmed in a dialog first.
  const save = async (confirmed = false) => {
    if (holds.length) {
      toast.error('작성 중인 사진을 추가하거나 취소해 주세요');
      return;
    }
    if (blocking.length) {
      setBlocked(true);
      return;
    }
    // Only the changed keys are sent, so a field edited elsewhere meanwhile is
    // not overwritten with the value this page loaded.
    const bodies = Object.entries(updates).map(([url, u]) => {
      const fields = editableFields(u.fields);
      return { url, body: u.values, fields, full: { ...toFormValues(fields, u.row), ...u.values } };
    });
    const errors = bodies.flatMap(({ full, fields }) => validateFields(full, fields).errors);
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
    finish();
  };

  return (
    <Context.Provider value={session}>
      {/* Typing during a save would be lost when the save finishes. */}
      <div className="contents" inert={saving}>
        {children}
      </div>
      <Dock ref={dockRef} badge={editing ? count : 0}>
        {editing ? (
          <div ref={barRef} className="contents">
            <span className="hidden px-2 tabular-nums text-muted-foreground md:inline">변경 {count}개</span>
            {locale && (
              <div role="group" aria-label="편집 언어" className="flex gap-0.5 rounded-full bg-secondary p-1 md:gap-1">
                {EDIT_LANGUAGES.map((language) => {
                  const missing = blanks.filter((b) => b.locale === language.locale).length;
                  return (
                    <button
                      key={language.locale}
                      type="button"
                      aria-pressed={locale === language.locale}
                      aria-label={`${language.name}, 빈 칸 ${missing}개`}
                      title={missing ? `빈 칸 ${missing}개` : '빈 칸 없음'}
                      className="relative flex h-9 items-center gap-1.5 rounded-full px-2.5 font-medium outline-none focus-visible:ring-1 focus-visible:ring-ring aria-pressed:bg-card aria-pressed:shadow-md md:h-7 md:px-4"
                      onClick={() => setLocale(language.locale)}
                    >
                      {language.code}
                      <span
                        className={cn('absolute right-1 top-1.5 size-1.5 rounded-full md:hidden', missing ? 'bg-red-500' : 'bg-green-500')}
                      />
                      {missing ? (
                        <span className="hidden min-w-5 rounded bg-destructive px-1 text-center text-xs/5 font-semibold tabular-nums text-destructive-foreground md:inline">
                          {missing}
                        </span>
                      ) : (
                        <Check className="hidden size-3.5 text-muted-foreground md:inline" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
            <DockSeparator />
            <Button
              variant="ghost"
              aria-label="미리보기"
              aria-pressed={preview}
              className="h-10 w-9 rounded-full p-0 aria-pressed:bg-accent md:hidden"
              onClick={() => setPreview(!preview)}
            >
              <Eye />
            </Button>
            <div className="hidden items-center gap-2 px-2 md:flex">
              <Switch id="edit-preview" checked={preview} onCheckedChange={setPreview} />
              <Label htmlFor="edit-preview">미리보기</Label>
            </div>
            <DockSeparator />
            <Button size="sm" variant="ghost" className="h-10 rounded-full px-2.5 text-sm md:px-3.5" disabled={saving} onClick={close}>
              닫기
            </Button>
            <Button size="sm" className="h-10 rounded-full px-3 text-sm font-semibold shadow-none md:px-[18px]" disabled={saving || !count} onClick={() => save()}>
              {saving ? '저장 중...' : '저장'}
            </Button>
          </div>
        ) : (
          <Button ref={editRef} className="h-10 rounded-full px-3 font-semibold shadow-none md:px-[18px]" onClick={() => setEditing(true)}>
            <Pencil /> 편집
          </Button>
        )}
      </Dock>
      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent
          className="gap-6 border-0 bg-card max-sm:h-dvh max-sm:max-w-none max-sm:content-start sm:max-w-[360px] [&>button]:top-[30px] [&>button]:right-6 [&>button]:grid [&>button]:size-5 [&>button]:place-items-center [&>button]:rounded-full [&>button]:text-muted-foreground [&>button]:opacity-100"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            confirmOpener.current = document.activeElement as HTMLElement | null;
            deleteRef.current?.focus();
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            confirmOpener.current?.focus();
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
      <ConfirmDialog
        open={closing}
        onOpenChange={setClosing}
        title="변경사항을 버릴까요?"
        description="저장하지 않은 변경은 사라집니다."
        cancelLabel="계속 편집"
        confirmLabel="버리기"
        destructive
        onConfirm={discardAndFinish}
      />
      <Dialog open={!!leaving} onOpenChange={(open) => !open && stay()}>
        <DialogContent className="gap-6 border-0 bg-card sm:max-w-[360px]">
          <DialogHeader className="space-y-2 text-left">
            <DialogTitle className="pr-7 text-base leading-6 font-normal tracking-normal">변경 {pending}개를 버리고 이동할까요?</DialogTitle>
            <DialogDescription>저장하지 않은 변경은 사라집니다.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2 sm:space-x-0">
            <Button
              variant="secondary"
              className="shadow-none"
              onClick={stay}
            >
              계속 편집
            </Button>
            <Button
              variant="destructive"
              className="shadow-none"
              onClick={() => {
                const go = leaving?.go;
                setLeaving(null);
                discard();
                finish();
                go?.();
              }}
            >
              버리고 이동
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={blocked} onOpenChange={setBlocked}>
        <DialogContent
          className="max-w-md"
          onCloseAutoFocus={(e) => {
            if (!target.current) return;
            e.preventDefault();
            openField(target.current.id, target.current.key);
            target.current = null;
          }}
        >
          <DialogHeader>
            <DialogTitle>빈 칸 {blocking.length}개가 있어 저장할 수 없어요</DialogTitle>
            <DialogDescription>
              추가하거나 고친 항목은 세 언어 모두 채워야 저장할 수 있어요. 항목을 누르면 해당 언어와 칸으로 이동합니다.
            </DialogDescription>
          </DialogHeader>
          <div className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto p-px">
            {blocking.map((blank) => (
              <Button
                key={`${blank.id}:${blank.key}`}
                variant="secondary"
                className="shrink-0 justify-start gap-3 shadow-none"
                onClick={() => {
                  target.current = blank;
                  setLocale(blank.locale);
                  setPreview(false);
                  setBlocked(false);
                }}
              >
                <span className="w-6 text-left text-xs text-muted-foreground">
                  {EDIT_LANGUAGES.find((language) => language.locale === blank.locale)?.code}
                </span>
                <span className="min-w-0 flex-1 truncate text-left">{blank.label}</span>
                <span>이동 →</span>
              </Button>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBlocked(false)}>
              닫기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Context.Provider>
  );
}
