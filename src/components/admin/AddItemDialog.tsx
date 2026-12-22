'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { localeFields, toFormValues, type FieldDef } from '@/lib/admin-fields';
import { useEditSession } from './edit-session';
import ItemSheet from './ItemSheet';

type Props = {
  // Collection URL the item is created at (POST).
  endpoint: string;
  fields: FieldDef[];
  // What is added, e.g. "경력".
  name: string;
  // Button text, when it is shorter than "<name> 추가".
  label?: string;
  initial?: Record<string, unknown>;
  className?: string;
};

// "Add" button (edit mode only) that opens a dialog for the fields of a new item
// in the editing language and stages it in the edit session; it is sent on Save,
// once the other languages are filled in too.
export default function AddItemDialog({ endpoint, fields, name, label, initial = {}, className }: Props) {
  const session = useEditSession();
  const [open, setOpen] = useState(false);
  const { locale } = session;
  if (!session.chrome || !locale) return null;
  const title = `${name} 추가`;

  return (
    <>
      <Button size="sm" variant="outline" className={className} aria-label={title} onClick={() => setOpen(true)}>
        <Plus /> {label ?? title}
      </Button>
      {open && (
        <ItemSheet
          centered
          open
          onOpenChange={setOpen}
          title={title}
          fields={localeFields(fields, locale)}
          initial={initial}
          submitLabel="추가"
          onSubmit={(values) => {
            session.create(endpoint, fields, { ...toFormValues(fields, {}), ...values }, name);
            return true;
          }}
        />
      )}
    </>
  );
}
