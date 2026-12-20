'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LOCALES, localizedKey, validateFields, type FieldDef } from '@/lib/admin-fields';
import { adminRequest } from '@/lib/admin-client';

type Props = {
  title: string;
  fields: FieldDef[];
  initial: Record<string, unknown>;
  url: string;
  method: 'POST' | 'PATCH';
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const inputClass =
  'w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-sm focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring';

function toStrings(fields: FieldDef[], initial: Record<string, unknown>) {
  const out: Record<string, string> = {};
  for (const f of fields) {
    const keys = f.localized ? LOCALES.map((l) => localizedKey(f.name, l)) : [f.name];
    for (const k of keys) out[k] = initial[k] == null ? '' : String(initial[k]);
  }
  return out;
}

// Edit form for one item: localized fields get one input per language, and
// saving stays disabled until every required field is filled in.
export default function ItemFormDialog({ title, fields, initial, url, method, open, onOpenChange }: Props) {
  const router = useRouter();
  const [values, setValues] = useState(() => toStrings(fields, initial));
  const [saving, setSaving] = useState(false);
  const { errors } = validateFields(values, fields);

  const set = (key: string, v: string) => setValues((prev) => ({ ...prev, [key]: v }));

  const input = (f: FieldDef, key: string) => {
    if (f.options) {
      return (
        <select id={key} className={inputClass} value={values[key]} onChange={(e) => set(key, e.target.value)}>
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
      return <textarea id={key} rows={f.rows ?? 5} className={inputClass} value={values[key]} onChange={(e) => set(key, e.target.value)} />;
    }
    return <Input id={key} type={f.kind === 'number' ? 'number' : 'text'} value={values[key]} onChange={(e) => set(key, e.target.value)} />;
  };

  const onSave = async () => {
    if (errors.length) return;
    setSaving(true);
    const ok = await adminRequest(url, method, values);
    setSaving(false);
    if (!ok) return;
    toast.success('저장했습니다');
    onOpenChange(false);
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !saving && onOpenChange(v)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>다국어 항목은 KO / EN / JP 모두 입력해야 저장할 수 있습니다.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {fields.map((f) =>
            f.localized ? (
              <fieldset key={f.name} className="space-y-1.5">
                <legend className="mb-1.5 text-sm font-medium">{f.label}</legend>
                {LOCALES.map((l) => {
                  const key = localizedKey(f.name, l);
                  return (
                    <div key={key} className="flex items-start gap-2">
                      <label htmlFor={key} className="w-8 pt-2 text-xs text-muted-foreground">
                        {l.toUpperCase()}
                      </label>
                      {input(f, key)}
                    </div>
                  );
                })}
              </fieldset>
            ) : (
              <div key={f.name} className="space-y-1.5">
                <label htmlFor={f.name} className="text-sm font-medium">
                  {f.label}
                  {f.required && ' *'}
                </label>
                {input(f, f.name)}
              </div>
            )
          )}
        </div>

        {errors.length > 0 && <p className="text-sm text-destructive">입력 필요: {errors.join(', ')}</p>}

        <DialogFooter className="mt-2 gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            취소
          </Button>
          <Button onClick={onSave} disabled={saving || errors.length > 0}>
            {saving ? '저장 중...' : '저장'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
