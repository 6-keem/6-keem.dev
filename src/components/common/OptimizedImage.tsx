'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

// next/image, falling back to the original file if the optimized one fails to
// load (an unsupported format, or the monthly transformation quota being used up).
export default function OptimizedImage({ src, onError, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      {...props}
      src={src}
      unoptimized={failed || props.unoptimized}
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
    />
  );
}
