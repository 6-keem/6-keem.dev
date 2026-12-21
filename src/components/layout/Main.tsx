import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

export default function Main({ children }: { children: ReactNode }) {
  return <main className={cn('flex-1 min-h-screen pt-[64px] pb-[48px] relative')}>{children}</main>;
}
