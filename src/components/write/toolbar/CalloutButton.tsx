'use client';

import { useState } from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { MessageSquareWarning } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import ColorDot from './ColorDot';
import IconToolButton from './IconToolButton';
import { insertAtCursor } from './insertAtCursor';
import { calloutSnippet } from './snippets';
import { CALLOUT_PREVIEW_CLASS, CALLOUT_TYPES, type CalloutType, type ToolbarButtonProps } from './types';
import { useInsertClose } from './useInsertClose';

const CALLOUT_LABEL: Record<CalloutType, string> = { normal: '기본', info: '정보', warn: '주의', danger: '위험' };

export default function CalloutButton({ content, setContent, textareaId }: ToolbarButtonProps) {
  const [type, setType] = useState<CalloutType>('normal');
  const [title, setTitle] = useState('');
  const [open, setOpen] = useState(false);
  const { markInserted, onCloseAutoFocus } = useInsertClose();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <IconToolButton icon={MessageSquareWarning} label="콜아웃" />
      </PopoverTrigger>

      <PopoverContent align="start" className="w-[314px] space-y-3.5" aria-label="콜아웃 넣기" onCloseAutoFocus={onCloseAutoFocus}>
        <div className="space-y-1.5">
          <div id="callout-type" className="text-[13px] font-medium text-muted-foreground">
            종류
          </div>
          <RadioGroupPrimitive.Root
            value={type}
            onValueChange={(v) => setType(v as CalloutType)}
            orientation="horizontal"
            aria-labelledby="callout-type"
            className="flex justify-between rounded-lg bg-muted p-[3px]"
          >
            {CALLOUT_TYPES.map((t) => (
              <RadioGroupPrimitive.Item
                key={t}
                value={t}
                className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring data-[state=checked]:bg-card data-[state=checked]:shadow-xs"
              >
                <ColorDot className={`h-2 w-2 border-0 ${CALLOUT_PREVIEW_CLASS[t]}`} />
                {CALLOUT_LABEL[t]}
              </RadioGroupPrimitive.Item>
            ))}
          </RadioGroupPrimitive.Root>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="callout-title" className="text-[13px] text-muted-foreground">
            제목 (선택)
          </Label>
          <Input id="callout-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="예: 주의" />
        </div>

        <Button
          className="w-full"
          onClick={() => {
            const snippet = calloutSnippet({ type, title });
            markInserted();
            insertAtCursor({
              textareaId,
              value: content,
              setValue: setContent,
              mode: { kind: 'insert', text: snippet },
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
