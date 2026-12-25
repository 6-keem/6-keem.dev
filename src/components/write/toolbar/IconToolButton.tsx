'use client';

import { Button } from '@/components/ui/button';
import type { LucideIcon } from 'lucide-react';

type IconToolButtonProps = React.ComponentProps<typeof Button> & {
  icon: LucideIcon;
  label: string;
};

export default function IconToolButton({ icon: Icon, label, ...props }: IconToolButtonProps) {
  return (
    <Button type="button" variant="ghost" size="sm" className="gap-1.5 px-2 text-[13px]" {...props}>
      <Icon className="text-muted-foreground" />
      {label}
    </Button>
  );
}
