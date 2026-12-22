import { getImageProps } from 'next/image';

// Public files in the project's storage bucket. next.config.ts only lets the
// optimizer fetch these, so anything else is served as it is.
const BUCKET_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/image-bucket/`;

// SVG is not optimized (no raster to resize), so it stays a direct request.
export const canOptimize = (src: unknown): src is string =>
  typeof src === 'string' && src.startsWith(BUCKET_PREFIX) && !/\.svg(\?|$)/i.test(src);

// URL the browser requests for an optimized copy, for places that need a plain string.
export const optimizedUrl = (src: string, width: number) =>
  canOptimize(src) ? getImageProps({ src, alt: '', width, height: width }).props.src : src;
