import OptimizedImage from '@/components/common/OptimizedImage';

interface ImageProps {
    src: string;
    alt: string;
}

export const Image = ({ src, alt }: ImageProps) => {
    return (
        <>
            {/* Natural size: the file's own dimensions are not stored, so width and height stay 0 and CSS
                (max-width: 100% from the base styles) sizes it, as the plain img did. Optimized copies are
                never enlarged, so a small image keeps its size. */}
            <OptimizedImage
                src={src}
                alt={alt}
                width={0}
                height={0}
                sizes="(max-width: 750px) 100vw, 750px"
                style={{ width: "auto", height: "auto" }}
                className="mx-auto mb-0 mt-8 rounded-md"
            />
            {alt !== "" && (
                <span className="mb-8 mt-2 block w-full text-center text-sm text-gray-500 dark:text-gray-400">
                    {alt}
                </span>
            )}
        </>
    );
};
