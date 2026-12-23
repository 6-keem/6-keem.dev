'use client';

import { useState } from 'react';
import { takeFallback } from '@/components/common/OptimizedImage';
import { canOptimize } from '@/lib/image';

interface ImageProps {
    src: string;
    alt: string;
    // Markdown title: `![caption](url "bg")` puts the image in a gray background frame.
    title?: string;
}

// One optimized copy at most 1920px wide, with no srcset: a srcset with width
// descriptors would make the browser scale the file by the chosen candidate, so
// an image smaller than that candidate would show smaller than its own size.
// The optimizer never enlarges, so the copy keeps the original's size up to 1920px,
// and CSS (max-width: 100%) sizes it as the plain img did.
const optimized = (src: string) => `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=75`;

export const Image = ({ src, alt, title }: ImageProps) => {
    const [failed, setFailed] = useState(false);
    const url = !failed && canOptimize(src) ? optimized(src) : src;
    const framed = title?.trim() === "bg";
    const image = (
        <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={url}
                loading="lazy"
                decoding="async"
                alt={alt}
                className={framed ? "mx-auto my-0 block rounded-md" : "mx-auto mb-0 mt-8 rounded-md"}
                onError={() => {
                    if (url !== src && takeFallback()) setFailed(true);
                }}
            />
        </>
    );
    return (
        <>
            {framed ? (
                <div className="mb-0 mt-8 rounded-2xl bg-zinc-200 p-4 sm:p-10 dark:bg-zinc-800">
                    {image}
                </div>
            ) : (
                image
            )}
            {alt !== "" && (
                <span className="mb-8 mt-2 block w-full text-center text-sm text-gray-500 dark:text-gray-400">
                    {alt}
                </span>
            )}
        </>
    );
};
