'use client';

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { GripVertical, Minimize2, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// The dock's center as a fraction of the window: it survives the different dock
// widths of the screens. null: never moved, centered by CSS.
type Position = { x: number; y: number } | null;
type Saved = { pos: Position; min: boolean };

const KEY = 'admin-dock';
const MARGIN = 8;
const STEP = 16;
const DRAG_THRESHOLD = 4;
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-STEP, 0],
  ArrowRight: [STEP, 0],
  ArrowUp: [0, -STEP],
  ArrowDown: [0, STEP],
};

const viewport = () => ({ width: document.documentElement.clientWidth, height: window.innerHeight });

const clamp = (value: number, size: number, max: number) => Math.min(Math.max(value, MARGIN + size / 2), max - MARGIN - size / 2);

// The position that puts `el`'s center at (x, y), kept inside the window.
function positionAt(el: HTMLElement, x: number, y: number) {
  const { width, height } = viewport();
  return { x: clamp(x, el.offsetWidth, width) / width, y: clamp(y, el.offsetHeight, height) / height };
}

function centerOf(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

type Props = {
  children: ReactNode;
  // Number of pending changes, shown on the minimized button.
  badge?: number;
  ref?: Ref<HTMLDivElement>;
};

// The admin's floating bar: dragged by its handle, minimized to a round button.
// Position and minimized state are shared by every screen.
export default function Dock({ children, badge = 0, ref }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current!, []);
  const [{ pos, min }, setSaved] = useState<Saved>({ pos: null, min: false });
  // Hidden until the saved place is known, so a moved dock never shows at the center first.
  const [ready, setReady] = useState(false);
  const drag = useRef<{ pointer: { x: number; y: number }; center: { x: number; y: number }; moved: boolean } | null>(null);
  const moved = useRef(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const toggled = useRef(false);

  // Read after mount: the server does not know what this browser saved.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null;
      if (saved) setSaved({ pos: saved.pos, min: saved.min });
    } catch (e) {
      console.error(e);
    }
    setReady(true);
  }, []);

  const update = (next: Saved) => {
    setSaved(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch (e) {
      console.error(e);
    }
  };

  // Places the box, again whenever the window or the dock changes size.
  useLayoutEffect(() => {
    const el = rootRef.current!;
    const place = () => {
      if (!pos) {
        el.removeAttribute('style');
        return;
      }
      const { width, height } = viewport();
      Object.assign(el.style, {
        left: `${clamp(pos.x * width, el.offsetWidth, width) - el.offsetWidth / 2}px`,
        top: `${clamp(pos.y * height, el.offsetHeight, height) - el.offsetHeight / 2}px`,
        right: 'auto',
        bottom: 'auto',
        margin: '0',
      });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
    };
  }, [pos, min]);

  // The button just pressed is gone: focus its counterpart.
  useEffect(() => {
    if (!toggled.current) return;
    toggled.current = false;
    toggleRef.current?.focus();
  }, [min]);

  const toggle = () => {
    toggled.current = true;
    update({ pos, min: !min });
  };

  const moveTo = (x: number, y: number) => update({ pos: positionAt(rootRef.current!, x, y), min });

  const dragProps = {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      moved.current = false;
      drag.current = { pointer: { x: e.clientX, y: e.clientY }, center: centerOf(rootRef.current!), moved: false };
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.pointer.x;
      const dy = e.clientY - d.pointer.y;
      if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      d.moved = moved.current = true;
      moveTo(d.center.x + dx, d.center.y + dy);
    },
    onLostPointerCapture: () => {
      drag.current = null;
    },
  };

  return (
    <div
      ref={rootRef}
      className={cn('not-prose fixed inset-x-0 bottom-6 z-40 mx-auto w-max text-foreground print:hidden', !ready && 'invisible')}
    >
      {min ? (
        <>
          <Button
            ref={toggleRef}
            variant="ghost"
            aria-label="펼치기"
            title="펼치기"
            className="size-[50px] cursor-grab touch-none select-none rounded-full border bg-card p-0 shadow-lg active:cursor-grabbing [&_svg]:size-[18px]"
            {...dragProps}
            // A drag ends with a click too; the keyboard's click has no detail.
            onClick={(e) => !(e.detail && moved.current) && toggle()}
          >
            <Pencil />
          </Button>
          {badge > 0 && (
            <span className="pointer-events-none absolute right-0 top-0 min-w-4 rounded-full bg-blue-400 px-1 text-center text-[11px]/4 font-semibold tabular-nums text-black">
              {badge}
            </span>
          )}
        </>
      ) : (
        <div className="flex h-[58px] items-center gap-0.5 whitespace-nowrap rounded-full border bg-card px-1 text-sm shadow-lg md:gap-1 md:px-2">
          <button
            type="button"
            aria-label="dock 이동"
            className="flex h-10 w-6 shrink-0 cursor-grab touch-none select-none items-center justify-center rounded-full text-muted-foreground outline-hidden hover:bg-accent focus-visible:ring-1 focus-visible:ring-ring active:cursor-grabbing active:bg-accent md:w-7"
            {...dragProps}
            onDoubleClick={() => update({ pos: null, min })}
            onKeyDown={(e) => {
              if (e.key !== 'Home' && !ARROWS[e.key]) return;
              e.preventDefault();
              if (e.key === 'Home') return update({ pos: null, min });
              const { x, y } = centerOf(rootRef.current!);
              moveTo(x + ARROWS[e.key][0], y + ARROWS[e.key][1]);
            }}
          >
            <GripVertical className="size-4" />
          </button>
          {children}
          <DockSeparator />
          <Button
            ref={toggleRef}
            variant="ghost"
            aria-label="최소화"
            title="최소화"
            className="h-10 w-9 rounded-full p-0 text-muted-foreground md:w-10"
            onClick={toggle}
          >
            <Minimize2 />
          </Button>
        </div>
      )}
    </div>
  );
}

// Phones have no room for dividers.
export function DockSeparator() {
  return <span className="mx-1 hidden h-6 w-px shrink-0 bg-border md:block" />;
}
