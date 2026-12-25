'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { LANGUAGES } from '@/config/nav-text';
import type { Locale } from '@/config/types';
import { LOCALES, localizedKey, missingLocales, toFormValues, validateFields, type FieldDef } from '@/lib/admin-fields';
import { cn } from '@/lib/utils';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  // Localized fields get one input per language, switched by the tabs.
  fields: FieldDef[];
  // Language tab shown first.
  locale: Locale;
  initial: Record<string, unknown>;
  // Resolves to true when the sheet may close.
  onSubmit: (values: Record<string, string>) => boolean | Promise<boolean>;
  submitLabel?: string;
};

// Select items cannot have an empty value.
const NONE_VALUE = '__none__';

const description = 'KO · EN · JA 탭에서 모든 언어를 채워 주세요. 탭을 바꿔도 입력한 내용은 유지됩니다.';

// In the order the forms and validation use (KO, EN, JA).
const TABS = LANGUAGES.toSorted((a, b) => LOCALES.indexOf(a.locale) - LOCALES.indexOf(b.locale));

// Centered dialog with every field of an item; closing with changed input asks first. Shared fields
// show once; the localized ones follow the language tabs, and what was typed in
// one language stays when switching. Submitting stays disabled until every
// required field is filled in, in every language.
export default function ItemSheet({ open, onOpenChange, title, fields, locale, initial, onSubmit, submitLabel = '저장' }: Props) {
  const [start] = useState(() => toFormValues(fields, initial));
  const [values, setValues] = useState(start);
  const [discarding, setDiscarding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState(locale);
  // What had focus when the sheet opened; it gets focus back on close.
  const opener = useRef<HTMLElement | null>(null);
  const { errors } = validateFields(values, fields);
  const hasLocalized = fields.some((f) => f.localized);

  const set = (key: string, v: string) => setValues((prev) => ({ ...prev, [key]: v }));

  const input = (f: FieldDef, key: string) => {
    const common = { id: key, value: values[key], disabled: f.readOnly };
    if (f.options) {
      return (
        <Select value={values[key]} disabled={f.readOnly} onValueChange={(v) => set(key, v === NONE_VALUE ? '' : v)}>
          <SelectTrigger id={key}>
            <SelectValue placeholder="선택" />
          </SelectTrigger>
          <SelectContent>
            {!f.required && <SelectItem value={NONE_VALUE}>선택 안 함</SelectItem>}
            {f.options.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }
    if (f.kind === 'textarea') {
      return <Textarea {...common} rows={f.rows ?? 5} onChange={(e) => set(key, e.target.value)} />;
    }
    return <Input {...common} type={f.kind === 'number' ? 'number' : 'text'} onChange={(e) => set(key, e.target.value)} />;
  };

  const submit = async () => {
    if (errors.length) return;
    setBusy(true);
    const ok = await onSubmit(values);
    setBusy(false);
    if (ok) onOpenChange(false);
  };

  const dirty = Object.keys(start).some((k) => values[k] !== start[k]);
  // Esc, overlay, x and Cancel: ask before throwing input away.
  const requestClose = () => {
    if (busy) return;
    if (dirty) setDiscarding(true);
    else onOpenChange(false);
  };

  const fieldList = (className: string) => (
    <div className={className}>
      {fields.map((f) => {
        const key = f.localized ? localizedKey(f.name, tab) : f.name;
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {f.label}
              {f.localized && ` (${TABS.find((t) => t.locale === tab)?.code})`}
              {(f.localized || (f.required && !f.readOnly)) && ' *'}
            </Label>
            {input(f, key)}
          </div>
        );
      })}
    </div>
  );
  const tabs = hasLocalized && (
    <div role="tablist" aria-label="언어" className="flex gap-1 self-start rounded-full bg-secondary p-1">
      {TABS.map(({ locale: l, name, code }) => {
        const missing = missingLocales(fields, values).includes(l);
        return (
          <button
            key={l}
            type="button"
            role="tab"
            aria-selected={tab === l}
            aria-label={missing ? `${name}, 빈 칸 있음` : name}
            title={missing ? '빈 칸 있음' : name}
            className={cn(
              'relative h-8 rounded-full px-4 text-sm font-medium outline-none focus-visible:ring-1 focus-visible:ring-ring',
              tab === l && 'bg-card shadow-sm'
            )}
            onClick={() => setTab(l)}
          >
            {code}
            {missing && <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-red-500" />}
          </button>
        );
      })}
    </div>
  );
  const errorText = errors.length > 0 && (
    <p className="text-sm text-red-700 dark:text-red-300">입력 필요: {errors.join(', ').replaceAll('(JP)', '(JA)')}</p>
  );
  const submitText = busy ? '저장 중...' : submitLabel;

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => !v && requestClose()}>
        <DialogContent
          className="flex max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-xl flex-col rounded-lg"
          onOpenAutoFocus={() => {
            opener.current = document.activeElement as HTMLElement | null;
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            opener.current?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          {tabs}
          {fieldList('-mx-6 min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-1')}
          {errorText}
          <DialogFooter className="flex-row justify-end gap-2 space-x-0">
            <Button variant="outline" onClick={requestClose} disabled={busy}>
              취소
            </Button>
            <Button onClick={submit} disabled={busy || errors.length > 0}>
              {submitText}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={discarding} onOpenChange={setDiscarding}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>입력한 내용을 버릴까요?</DialogTitle>
            <DialogDescription>저장하지 않은 입력이 사라집니다.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2 space-x-0">
            <Button variant="outline" onClick={() => setDiscarding(false)}>
              계속 입력
            </Button>
            <Button variant="destructive" onClick={() => onOpenChange(false)}>
              버리기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
