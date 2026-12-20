'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { FieldDef } from '@/lib/admin-fields';
import { adminRequest } from '@/lib/admin-client';
import { useEditSession } from './edit-session';
import ItemSheet from './ItemSheet';

type Props = {
  label: string;
  fields: FieldDef[];
  initial: Record<string, unknown>;
  url: string;
};

// Admin-only button that edits a single record (PATCH {url}) right away.
// Shown in edit mode only.
export default function EditItemButton({ label, fields, initial, url }: Props) {
  const session = useEditSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  if (!session.chrome) return null;

  const onSave = async (values: Record<string, string>) => {
    if (!(await adminRequest(url, 'PATCH', values))) return false;
    toast.success('저장했습니다');
    router.refresh();
    return true;
  };

  return (
    <>
      <Button size="sm" variant="outline" className="print:hidden" onClick={() => setOpen(true)}>
        <Pencil /> {label}
      </Button>
      {open && <ItemSheet open onOpenChange={setOpen} title={label} fields={fields} initial={initial} onSubmit={onSave} />}
    </>
  );
}
