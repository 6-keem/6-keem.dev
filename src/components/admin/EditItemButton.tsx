'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { FieldDef } from '@/lib/admin-fields';
import ItemFormDialog from './ItemFormDialog';

type Props = {
  label: string;
  fields: FieldDef[];
  initial: Record<string, unknown>;
  url: string;
};

// Admin-only button that edits a single record (PATCH {url}).
export default function EditItemButton({ label, fields, initial, url }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" variant="outline" className="border-dashed border-amber-500/60 print:hidden" onClick={() => setOpen(true)}>
        <Pencil /> {label}
      </Button>
      {open && <ItemFormDialog open onOpenChange={setOpen} title={label} fields={fields} initial={initial} url={url} method="PATCH" />}
    </>
  );
}
