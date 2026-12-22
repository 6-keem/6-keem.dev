'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { canOptimize } from '@/lib/image';

// Falling back to the original file costs Supabase egress, so a page may do it
// only a few times. If optimizing fails for every image (quota used up, a
// platform error), the rest stay broken instead of all downloading originals.
let fallbacksLeft = 3;
export const takeFallback = () => fallbacksLeft-- > 0;

// next/image, falling back to the original file if the optimized one fails to
// load (an unsupported format). Files outside the storage bucket are not optimized.
export default function OptimizedImage({ src, onError, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      {...props}
      src={src}
      unoptimized={failed || props.unoptimized || !canOptimize(src)}
      onError={(e) => {
        if (!failed && takeFallback()) setFailed(true);
        onError?.(e);
      }}
    />
  );
}
