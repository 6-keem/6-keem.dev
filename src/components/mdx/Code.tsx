import type { ComponentProps } from 'react';

// Inline code. `<Code accent>npm run build</Code>` shows it in the accent color;
// both styles are in tailwind.config.ts (typography).
export const Code = ({ accent, ...props }: ComponentProps<'code'> & { accent?: boolean | string }) => (
  // The editor preview passes the bare attribute as an empty string.
  <code {...props} data-accent={accent === true || accent === '' ? '' : undefined} />
);
