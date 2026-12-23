import type { ComponentType, PropsWithChildren } from 'react';
import { CircleAlert, Info as InfoCircle, TriangleAlert } from 'lucide-react';

import * as Classic from './Icons';
import { cn } from '@/lib/utils';
import { isCalloutType } from '@/components/write/toolbar/types';

type CalloutType = 'info' | 'warn' | 'danger' | 'normal';
type CalloutVariant = 'plain' | 'border' | 'fill' | 'line';
type CalloutIcon = 'default' | 'classic' | 'none';

interface CalloutProps extends PropsWithChildren {
  type?: CalloutType;
  title?: string;
  variant?: CalloutVariant;
  icon?: CalloutIcon;
}

const VARIANTS: CalloutVariant[] = ['plain', 'border', 'fill', 'line'];
const ICONS: CalloutIcon[] = ['default', 'classic', 'none'];

// Full class names so Tailwind can see them.
const tone = {
  info: {
    text: 'text-status-info',
    border: 'border-status-info/30',
    fill: 'bg-status-info/12 dark:bg-status-info/16',
    line: 'border-l-status-info',
  },
  warn: {
    text: 'text-status-warning',
    border: 'border-status-warning/30',
    fill: 'bg-status-warning/12 dark:bg-status-warning/16',
    line: 'border-l-status-warning',
  },
  danger: {
    text: 'text-status-danger',
    border: 'border-status-danger/30',
    fill: 'bg-status-danger/12 dark:bg-status-danger/16',
    line: 'border-l-status-danger',
  },
  normal: {
    text: 'text-muted-foreground',
    border: 'border-border',
    fill: 'bg-secondary',
    line: 'border-l-border',
  },
};

const defaultIcons: Record<Exclude<CalloutType, 'normal'>, ComponentType<{ className?: string }>> = {
  info: InfoCircle,
  warn: TriangleAlert,
  danger: CircleAlert,
};

// Keep the original classic look (info -> bulb, warn -> bolt).
const classicIcons: Record<CalloutType, ComponentType> = {
  info: Classic.Warn,
  warn: Classic.Info,
  danger: Classic.Danger,
  normal: Classic.Normal,
};

export const Callout = (props: CalloutProps) => {
  const type = !props.type || !isCalloutType(props.type) ? 'normal' : props.type;
  const variant = props.variant && VARIANTS.includes(props.variant) ? props.variant : 'plain';
  const iconMode = props.icon && ICONS.includes(props.icon) ? props.icon : 'default';
  const t = tone[type];

  // "normal" has no icon by default; it only shows one when classic is requested.
  let icon: React.ReactNode = null;
  if (iconMode === 'classic') {
    const C = classicIcons[type];
    icon = <C />;
  } else if (iconMode === 'default' && type !== 'normal') {
    const C = defaultIcons[type];
    icon = <C className="size-4" aria-hidden />;
  }

  return (
    <div
      className={cn(
        'my-6 flex items-start gap-2.5 rounded-md px-4 py-3.5 text-base leading-7 text-secondary-foreground',
        variant === 'fill' ? t.fill : 'bg-secondary',
        variant === 'border' && cn('border', t.border),
        variant === 'line' && cn('border-l-[3px]', t.line),
      )}
    >
      {icon && <div className={cn('flex h-7 shrink-0 items-center', t.text)}>{icon}</div>}

      <div className="callout-contents min-w-0 flex-1 [&>:first-child]:mt-0 [&>:last-child]:mb-0">
        {props.title ? (
          <>
            <div className="font-bold text-foreground">{props.title}</div>
            <div className="mt-1 text-sm leading-6 text-foreground/70 [&>:first-child]:mt-0 [&>:last-child]:mb-0">
              {props.children}
            </div>
          </>
        ) : (
          props.children
        )}
      </div>
    </div>
  );
};
