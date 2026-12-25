'use client';

import { useState } from 'react';
import { Table2 } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

import IconToolButton from './IconToolButton';
import { insertAtCursor } from './insertAtCursor';
import { useInsertClose } from './useInsertClose';
import { markdownTable } from './snippets';
import type { ToolbarButtonProps } from './types';

export default function TableButton({ content, setContent, textareaId }: ToolbarButtonProps) {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);

  const [open, setOpen] = useState(false);
  const { markInserted, onCloseAutoFocus } = useInsertClose();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <IconToolButton icon={Table2} label="표" />
      </PopoverTrigger>

      <PopoverContent align="start" className="w-64 space-y-3.5" aria-label="표 넣기" onCloseAutoFocus={onCloseAutoFocus}>
        <div className="space-y-2">
          <Label htmlFor="table-rows" className="text-[13px] text-muted-foreground">행</Label>
          <Input id="table-rows" type="number" min={2} max={30} value={rows} onChange={(e) => setRows(Number(e.target.value))} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="table-cols" className="text-[13px] text-muted-foreground">열</Label>
          <Input id="table-cols" type="number" min={2} max={12} value={cols} onChange={(e) => setCols(Number(e.target.value))} />
        </div>

        <Button
          className="w-full"
          onClick={() => {
            markInserted();
            insertAtCursor({
              textareaId,
              value: content,
              setValue: setContent,
              mode: { kind: 'insert', text: markdownTable(rows, cols) },
            });
            setOpen(false);
          }}
        >
          넣기
        </Button>
      </PopoverContent>
    </Popover>
  );
}
