'use client';

import { useState, type CSSProperties } from 'react';
import { DayPicker } from '@daypicker/react';
import { ko } from '@daypicker/react/locale/ko';
import '@daypicker/react/style.css';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';
import { isIsoDate } from '@/lib/admin-fields';

type Props = {
  value: string;
  label: string;
  // The edited value, or null when the edit is cancelled (Escape).
  onDone: (next: string | null) => void;
  className?: string;
};

const toDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

// Inline date editor: the date stays where it was and a popover holds a typed
// YYYY-MM-DD input and a calendar. Picking a day, Enter or clicking outside
// ends the edit; Escape cancels it.
export default function DateEditor({ value, label, onDone, className }: Props) {
  const [text, setText] = useState(value);
  const selected = isIsoDate(text) ? toDate(text) : undefined;
  const [month, setMonth] = useState(selected ?? new Date());

  return (
    <Popover open onOpenChange={(open) => !open && onDone(text)}>
      <PopoverAnchor asChild>
        <span className={className}>{value || label}</span>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-auto p-3"
        // The content is portaled, but React events still bubble to the card.
        onClick={(e) => e.stopPropagation()}
        onEscapeKeyDown={(e) => {
          e.preventDefault();
          onDone(null);
        }}
      >
        <Input
          value={text}
          placeholder="YYYY-MM-DD"
          aria-label={label}
          className="h-8"
          onChange={(e) => {
            setText(e.target.value);
            if (isIsoDate(e.target.value)) setMonth(toDate(e.target.value));
          }}
          onKeyDown={(e) => e.key === 'Enter' && onDone(text)}
        />
        <DayPicker
          mode="single"
          locale={ko}
          selected={selected}
          month={month}
          onMonthChange={setMonth}
          onSelect={(date) => onDone(date ? format(date, 'yyyy-MM-dd') : text)}
          style={{ '--rdp-accent-color': 'hsl(var(--primary))', '--rdp-accent-background-color': 'hsl(var(--accent))' } as CSSProperties}
        />
      </PopoverContent>
    </Popover>
  );
}
