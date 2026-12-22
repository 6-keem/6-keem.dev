'use client';

import { useRef, useState } from 'react';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toFormValues, validateFields, type FieldDef } from '@/lib/admin-fields';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  fields: FieldDef[];
  initial: Record<string, unknown>;
  // Resolves to true when the sheet may close.
  onSubmit: (values: Record<string, string>) => boolean | Promise<boolean>;
  submitLabel?: string;
  // Centered dialog instead of a side sheet; closing with input asks first.
  centered?: boolean;
};

const selectClass =
  'flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring';

const description = '편집 중인 언어의 내용만 바뀝니다. 다른 언어는 아래 바에서 언어를 바꿔 입력하세요.';

// Side sheet (or centered dialog) with every field of an item, in one language
// (see localeFields). Submitting stays disabled until every required field is
// filled in.
export default function ItemSheet({ open, onOpenChange, title, fields, initial, onSubmit, submitLabel = '저장', centered }: Props) {
  const [start] = useState(() => toFormValues(fields, initial));
  const [values, setValues] = useState(start);
  const [discarding, setDiscarding] = useState(false);
  const [busy, setBusy] = useState(false);
  // What had focus when the sheet opened; it gets focus back on close.
  const opener = useRef<HTMLElement | null>(null);
  const { errors } = validateFields(values, fields);

  const set = (key: string, v: string) => setValues((prev) => ({ ...prev, [key]: v }));

  const input = (f: FieldDef) => {
    const key = f.name;
    const common = { id: key, value: values[key], disabled: f.readOnly };
    if (f.options) {
      return (
        <select {...common} className={selectClass} onChange={(e) => set(key, e.target.value)}>
          <option value="">선택</option>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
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
      {fields.map((f) => (
        <div key={f.name} className="space-y-2">
          <Label htmlFor={f.name}>
            {f.label}
            {f.required && !f.readOnly && ' *'}
          </Label>
          {input(f)}
        </div>
      ))}
    </div>
  );
  const errorText = errors.length > 0 && <p className="text-sm text-red-700 dark:text-red-300">입력 필요: {errors.join(', ')}</p>;
  const submitText = busy ? '저장 중...' : submitLabel;

  if (centered) {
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

  return (
    <Sheet open={open} onOpenChange={(v) => !busy && onOpenChange(v)}>
      <SheetContent
        className="flex w-full flex-col sm:max-w-xl"
        onOpenAutoFocus={() => {
          opener.current = document.activeElement as HTMLElement | null;
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          opener.current?.focus();
        }}
      >
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>

        {fieldList('-mx-6 flex-1 space-y-5 overflow-y-auto px-6 py-1')}

        {errorText}

        <SheetFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            취소
          </Button>
          <Button onClick={submit} disabled={busy || errors.length > 0}>
            {submitText}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
