import { cn } from '@/lib/utils';

// Borderless fields show their focus as a ring.
export const fieldFocus =
  'rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card';

type Props = React.HTMLAttributes<HTMLDivElement> & {
  label: string;
  htmlFor?: string;
  labelId?: string;
};

export default function PropertyRow({ label, htmlFor, labelId, className, children, ...props }: Props) {
  const Label = htmlFor ? 'label' : 'span';

  return (
    <div className={cn('grid min-h-10 grid-cols-[88px_minmax(0,1fr)] items-center', className)} {...props}>
      <Label id={labelId} htmlFor={htmlFor} className="text-sm text-muted-foreground">
        {label}
      </Label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
