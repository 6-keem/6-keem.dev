import type { JSX, PropsWithChildren } from 'react';

import * as Icon from './Icons';
import { cn } from '@/lib/utils';
import { isCalloutType } from '@/components/write/toolbar/types';

type CalloutType = 'info' | 'warn' | 'danger' | 'normal';

interface CalloutProps extends PropsWithChildren {
  type?: CalloutType;
  title?: string;
}

interface IconType {
  [key: string]: {
    icon: () => JSX.Element;
    boxClass: string;
  };
}

const metadata: IconType = {
  info: {
    icon: Icon.Warn,
    boxClass: 'text-informative-foreground bg-informative',
  },
  danger: {
    icon: Icon.Danger,
    boxClass: 'text-destructive-foreground bg-destructive',
  },
  warn: {
    icon: Icon.Info,
    boxClass: 'text-warning-foreground bg-warning',
  },

  normal: {
    icon: Icon.Normal,
    boxClass: 'text-secondary-foreground bg-secondary',
  },
};

export const Callout = (props: CalloutProps) => {
  const type = !props.type || !isCalloutType(props.type) ? 'normal' : props.type;
  const metaObj = metadata[type];
  const Icon = metaObj.icon;
  const boxClassName = metaObj.boxClass;

  return (
    <div className={cn('my-6 flex items-center gap-3 rounded-md px-5 py-4', boxClassName)}>
      {type !== 'normal' && (
        <div>
          <Icon />
        </div>
      )}

      <div className="callout-contents min-w-0 flex-1">
        {props.title && <span style={{ fontWeight: 'bold' }}>{props.title}</span>}
        {props.children}
      </div>
    </div>
  );
};
