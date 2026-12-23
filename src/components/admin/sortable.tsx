'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { Reorder, useDragControls, useReducedMotion, type DragControls } from 'framer-motion';
import { GripVertical } from 'lucide-react';
import type { FieldDef } from '@/lib/admin-fields';
import { cn } from '@/lib/utils';
import { useEditSession } from './edit-session';
import type { ListItem } from './item-tools';

const order = (i: ListItem) => (i.value.sort_order == null || i.value.sort_order === '' ? 0 : Number(i.value.sort_order));

// Stages the new order of `visible` (the visible items of one list, in their
// new order) as sort_order edits. The list keeps the order numbers it had, in
// the new sequence; if some share a number, it is numbered from its lowest.
// Only items whose number changes are staged.
function stageOrder(session: ReturnType<typeof useEditSession>, visible: ListItem[], fields: FieldDef[]) {
  const sorted = visible.map(order).sort((a, b) => a - b);
  const distinct = new Set(sorted).size === sorted.length;
  visible.forEach((item, n) => {
    const next = distinct ? sorted[n] : sorted[0] + n;
    if (next !== order(item)) session.setField(item.url, fields, item.row, 'sort_order', String(next));
  });
}

type GroupContext = {
  // The url of the item picked up (by pointer or keyboard).
  active: string | null;
  keyboard: boolean;
  announce: string;
  reduced: boolean;
  urls: string[];
  groupRef: React.RefObject<HTMLElement | null>;
  begin: (url: string, keyboard: boolean) => void;
  move: (url: string, step: number) => void;
  commit: () => void;
  cancel: () => void;
};

const GroupCtx = createContext<GroupContext | null>(null);
const ItemCtx = createContext<{ url: string; controls: DragControls; label: (url: string) => string } | null>(null);

type ListProps = {
  // The items of the list, in order (removed ones included, they stay put).
  items: ListItem[];
  // Fields of the list, to stage sort_order.
  fields: FieldDef[];
  // The element around the items. Without it there is none (a fragment) outside edit mode.
  as?: 'div' | 'ul';
  className?: string;
  itemAs?: 'div' | 'li';
  itemClassName?: (item: ListItem) => string | false | undefined;
  children: (item: ListItem) => ReactNode;
};

// A list whose items can be reordered in edit mode. Outside edit mode (or for
// a single item) it only renders the items. Items never leave their list: the
// drag is limited to the list's own box.
export function SortableList({ items, fields, as, className, itemAs = 'div', itemClassName, children }: ListProps) {
  const session = useEditSession();
  const Item: ElementType = itemAs;
  if (!session.chrome) {
    const rows = items.map((item) => (
      <Item key={item.url} className={cn(itemClassName?.(item)) || undefined}>
        {children(item)}
      </Item>
    ));
    return as ? (
      <ListTag as={as} className={className}>
        {rows}
      </ListTag>
    ) : (
      <>{rows}</>
    );
  }
  return (
    <EditableList items={items} fields={fields} as={as ?? 'div'} className={className} itemAs={itemAs} itemClassName={itemClassName}>
      {children}
    </EditableList>
  );
}

const ListTag = ({ as: Tag, ...props }: { as: 'div' | 'ul'; className?: string; children: ReactNode }) => <Tag {...props} />;

function EditableList({ items, fields, as, className, itemAs, itemClassName, children }: ListProps & { as: 'div' | 'ul' }) {
  const session = useEditSession();
  const reduced = !!useReducedMotion();
  const groupRef = useRef<HTMLElement | null>(null);
  const elements = useRef(new Map<string, HTMLElement>());
  const marker = useRef<HTMLElement | null>(null);
  const urls = items.map((i) => i.url);
  const [draft, setDraft] = useState<string[] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [keyboard, setKeyboard] = useState(false);
  const [announce, setAnnounce] = useState('');
  // Bumped to abandon a drag in progress (Escape).
  const [generation, setGeneration] = useState(0);
  const latest = useRef({ items, draft, fields, session });
  useEffect(() => {
    latest.current = { items, draft, fields, session };
  });

  const values = draft ?? urls;

  const commit = useCallback(() => {
    const { items: all, draft: d, fields: f, session: s } = latest.current;
    // Dropped where it was picked up: nothing to stage.
    if (d && d.some((u, n) => u !== all[n]?.url)) {
      const byUrl = new Map(all.map((i) => [i.url, i]));
      const visible = d.map((u) => byUrl.get(u)).filter((i): i is ListItem => !!i && !i.removed);
      stageOrder(s, visible, f);
    }
    setDraft(null);
    setActive(null);
    setKeyboard(false);
  }, []);

  const cancel = useCallback(() => {
    setDraft(null);
    setActive(null);
    setKeyboard(false);
    setGeneration((g) => g + 1);
  }, []);

  const label = (url: string) => {
    const list = (latest.current.draft ?? latest.current.items.map((i) => i.url)).filter((u) => {
      const item = latest.current.items.find((i) => i.url === u);
      return item && !item.removed;
    });
    return `${list.length}개 중 ${list.indexOf(url) + 1}번째`;
  };

  const ctx: GroupContext = {
    active,
    keyboard,
    announce,
    reduced,
    urls: values,
    groupRef,
    begin: (url, kb) => {
      setActive(url);
      setKeyboard(kb);
      setDraft((d) => d ?? urls);
      if (kb) setAnnounce(`선택함, ${label(url)}. 위아래 화살표로 이동, 스페이스로 놓기, Esc로 취소`);
    },
    move: (url, step) => {
      const current = latest.current.draft ?? urls;
      const from = current.indexOf(url);
      // Skip items staged for deletion: they stay where they are.
      let to = from + step;
      const removed = (u: string) => latest.current.items.find((i) => i.url === u)?.removed;
      while (to >= 0 && to < current.length && removed(current[to])) to += step;
      if (from < 0 || to < 0 || to >= current.length) return;
      const next = [...current];
      next.splice(from, 1);
      next.splice(to, 0, url);
      latest.current.draft = next;
      setDraft(next);
      setAnnounce(`${label(url)}로 이동`);
      // The row's node moves in the DOM: keep the focus on its handle.
      requestAnimationFrame(() => elements.current.get(url)?.querySelector<HTMLElement>('[data-drag-handle]')?.focus());
    },
    commit: () => {
      const text = active ? label(active) : '';
      commit();
      if (text) setAnnounce(`놓음, ${text}`);
    },
    cancel: () => {
      cancel();
      setAnnounce('취소됨');
    },
  };

  // Escape abandons the drag, whether it is by pointer or keyboard.
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      cancel();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [active, cancel]);

  // The drop marker: a tinted slot with a 2px line on top, where the picked
  // item will land. It follows the neighbours as they slide out of the way.
  useEffect(() => {
    const el = marker.current;
    if (active === null || !el) return;
    let frame = 0;
    const tick = () => {
      const list = latest.current.draft ?? urls;
      const index = list.indexOf(active);
      const dragged = elements.current.get(active);
      const group = groupRef.current;
      if (dragged && group && index >= 0) {
        const box = group.getBoundingClientRect();
        const height = dragged.offsetHeight;
        const prev = elements.current.get(list[index - 1]);
        const next = elements.current.get(list[index + 1]);
        const top = prev ? prev.getBoundingClientRect().bottom : next ? next.getBoundingClientRect().top - height : box.top;
        el.style.transform = `translateY(${top - box.top}px)`;
        el.style.height = `${height}px`;
        el.style.opacity = '1';
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const Row = Reorder.Item as unknown as ElementType;
  const Markers = as === 'ul' ? 'li' : 'div';

  return (
    <GroupCtx.Provider value={ctx}>
      <Reorder.Group
        key={generation}
        as={as}
        axis="y"
        values={values}
        onReorder={(next: string[]) => {
          latest.current.draft = next;
          setDraft(next);
        }}
        ref={groupRef as React.Ref<never>}
        className={cn('relative', className)}
      >
        {values.map((url) => {
          const item = items.find((i) => i.url === url);
          if (!item) return null;
          return (
            <SortableItem
              key={url}
              url={url}
              Row={Row}
              as={itemAs}
              className={cn(itemClassName?.(item))}
              groupRef={groupRef}
              register={(el) => (el ? elements.current.set(url, el) : elements.current.delete(url))}
              labelOf={label}
            >
              {children(item)}
            </SortableItem>
          );
        })}
        {active !== null && (
          <Markers
            ref={marker as React.Ref<never>}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 z-20 rounded-md border-t-2 border-primary bg-primary/[0.06] opacity-0"
          />
        )}
      </Reorder.Group>
      <span className="sr-only" role="status" aria-live="assertive">
        {announce}
      </span>
    </GroupCtx.Provider>
  );
}

type ItemProps = {
  url: string;
  Row: ElementType;
  as?: 'div' | 'li';
  className?: string;
  groupRef: React.RefObject<HTMLElement | null>;
  register: (el: HTMLElement | null) => void;
  labelOf: (url: string) => string;
  children: ReactNode;
};

function SortableItem({ url, Row, as = 'div', className, groupRef, register, labelOf, children }: ItemProps) {
  const group = useContext(GroupCtx)!;
  const controls = useDragControls();
  const lifted = group.active === url;
  return (
    <ItemCtx.Provider value={{ url, controls, label: labelOf }}>
      <Row
        as={as}
        value={url}
        ref={register}
        dragListener={false}
        dragControls={controls}
        dragConstraints={groupRef}
        dragElastic={0}
        dragMomentum={false}
        tabIndex={-1}
        layout="position"
        transition={group.reduced ? { duration: 0 } : { type: 'spring', stiffness: 520, damping: 42 }}
        animate={{
          scale: lifted && !group.reduced ? 1.01 : 1,
          boxShadow: lifted ? '0 10px 28px -8px hsl(var(--foreground) / 0.28)' : '0 0 0 0 hsl(var(--foreground) / 0)',
        }}
        onDragStart={() => group.begin(url, false)}
        onDragEnd={() => group.commit()}
        className={cn(className, lifted && 'relative z-10 rounded-md bg-background ring-1 ring-border')}
      >
        {children}
      </Row>
    </ItemCtx.Provider>
  );
}

// Time a press must be held before the row is picked up. A mouse also picks it
// up once it moves a few pixels; a touch that moves first is a scroll.
const HOLD_MOUSE = 160;
const HOLD_TOUCH = 280;

// The grip of a sortable item, shown in its tools. Press and hold (or drag) to
// pick up the row; with the keyboard, Space picks up, the arrows move, Space or
// Enter drops, Esc cancels. Only the grip starts a drag, so clicking into the
// row's text fields never does.
export function DragHandle({ title, className }: { title: string; className?: string }) {
  const group = useContext(GroupCtx);
  const item = useContext(ItemCtx);
  const hold = useRef<{ timer: number; stop: () => void } | null>(null);
  useEffect(() => () => hold.current?.stop(), []);
  if (!group || !item) return null;
  const { url, controls } = item;
  const mine = group.active === url;

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || group.keyboard) return;
    const touch = e.pointerType !== 'mouse';
    const down = { x: e.clientX, y: e.clientY };
    const native = e.nativeEvent;
    const start = () => {
      stop();
      controls.start(native);
    };
    const onMove = (m: globalThis.PointerEvent) => {
      const far = Math.hypot(m.clientX - down.x, m.clientY - down.y);
      if (!touch && far > 4) start();
      else if (touch && far > 12) stop();
    };
    const stop = () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      hold.current = null;
    };
    const timer = window.setTimeout(start, touch ? HOLD_TOUCH : HOLD_MOUSE);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    hold.current = { timer, stop };
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!mine) group.begin(url, true);
      else if (group.keyboard) group.commit();
    } else if (mine && group.keyboard && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      group.move(url, e.key === 'ArrowUp' ? -1 : 1);
    }
  };

  return (
    <span
      className={cn(
        'absolute right-full flex items-center opacity-0 focus-within:opacity-100 group-focus-within/item:opacity-100 group-hover/item:opacity-100 [@media(hover:none)]:opacity-100',
        mine && 'opacity-100',
        className
      )}
    >
      <button
        type="button"
        data-drag-handle=""
        aria-label={`${title} 순서 변경 (스페이스로 선택, 화살표로 이동)`}
        aria-pressed={mine && group.keyboard}
        aria-roledescription="정렬 핸들"
        className={cn(
          'grid size-4 touch-none select-none place-items-center rounded-full text-muted-foreground outline-none [-webkit-touch-callout:none] hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring',
          mine ? 'cursor-grabbing text-foreground' : 'cursor-grab'
        )}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onContextMenu={(e) => e.preventDefault()}
        onBlur={() =>
          mine &&
          group.keyboard &&
          window.setTimeout(() => !document.activeElement?.hasAttribute('data-drag-handle') && group.cancel(), 120)
        }
      >
        <GripVertical className="size-3" />
      </button>
    </span>
  );
}
