'use client';

import { Highlighter } from 'lucide-react';

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

import ColorDot from './ColorDot';
import IconToolButton from './IconToolButton';
import { insertAtCursor } from './insertAtCursor';
import { useInsertClose } from './useInsertClose';
import { highlightWrap } from './snippets';
import { HIGHLIGHT_COLORS, HIGHLIGHT_PREVIEW_RGBA, type HighlightColor, type ToolbarButtonProps } from './types';

const HIGHLIGHT_LABEL: Record<HighlightColor, string> = {
  PEACH: '피치',
  MINT: '민트',
  LAVENDER: '라벤더',
  SKY: '하늘',
  LEMON: '레몬',
};

export default function HighlightButton({ content, setContent, textareaId }: ToolbarButtonProps) {
  const { markInserted, onCloseAutoFocus } = useInsertClose();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconToolButton icon={Highlighter} label="하이라이트" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-40" onCloseAutoFocus={onCloseAutoFocus}>
        {HIGHLIGHT_COLORS.map((color) => (
          <DropdownMenuItem
            key={color}
            onSelect={() => {
              const wrap = highlightWrap(color as HighlightColor);
              markInserted();
              insertAtCursor({
                textareaId,
                value: content,
                setValue: setContent,
                mode: {
                  kind: 'wrap',
                  before: wrap.before,
                  after: wrap.after,
                  placeholder: wrap.placeholder,
                },
              });
            }}
          >
            <div className="flex w-full items-center justify-between">
              <span>{HIGHLIGHT_LABEL[color]}</span>
              <ColorDot style={{ backgroundColor: HIGHLIGHT_PREVIEW_RGBA[color] }} />
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
