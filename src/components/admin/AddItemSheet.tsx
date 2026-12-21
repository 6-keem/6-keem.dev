'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { FieldDef } from '@/lib/admin-fields';
import { useEditSession } from './edit-session';
import ItemSheet from './ItemSheet';

type Props = {
  // Collection URL the item is created at (POST).
  endpoint: string;
  fields: FieldDef[];
  title: string;
  // Button text, when it is shorter than the title.
  label?: string;
  initial?: Record<string, unknown>;
  className?: string;
};

// "Add" button (edit mode only) that opens a sheet for every field of a new
// item and stages it in the edit session; it is sent on Save.
export default function AddItemSheet({ endpoint, fields, title, label = title, initial = {}, className }: Props) {
  const session = useEditSession();
  const [open, setOpen] = useState(false);
  if (!session.chrome) return null;

  return (
    <>
      <Button size="sm" variant="outline" className={className} aria-label={title} onClick={() => setOpen(true)}>
        <Plus /> {label}
      </Button>
      {open && (
        <ItemSheet
          open
          onOpenChange={setOpen}
          title={title}
          fields={fields}
          initial={initial}
          submitLabel="추가"
          onSubmit={(values) => {
            session.create(endpoint, fields, values);
            return true;
          }}
        />
      )}
    </>
  );
}
