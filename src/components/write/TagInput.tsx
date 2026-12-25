'use client';

import { X } from 'lucide-react';
import PropertyRow, { fieldFocus } from './PropertyRow';
import { cn } from '@/lib/utils';

type Props = {
  tags: string[];
  tagInput: string;
  setTagInput: (v: string) => void;
  onTagKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  removeTag: (tag: string) => void;
};

export default function TagInput({ tags, tagInput, setTagInput, onTagKeyDown, removeTag }: Props) {
  return (
    <PropertyRow label="태그" htmlFor="post-tags">
      <div className="flex flex-wrap items-center gap-1.5 py-1.5">
        {tags.map((t) => (
          <span key={t} className="inline-flex min-h-7 items-center gap-1 rounded-md bg-muted pl-2.5 pr-1 text-[13px] font-medium">
            {t}
            <button
              type="button"
              onClick={() => removeTag(t)}
              aria-label={`${t} 태그 삭제`}
              className="flex h-5 w-5 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}

        <input
          id="post-tags"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={onTagKeyDown}
          placeholder="태그 추가"
          className={cn('w-20 border-0 bg-transparent px-1 py-0 text-sm text-foreground placeholder:text-muted-foreground', fieldFocus)}
        />
      </div>
    </PropertyRow>
  );
}
