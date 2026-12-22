import { Photo } from "@/config/types";
import { useState, useEffect, useRef } from "react";
import Image, { getImageProps } from "next/image";
import { takeFallback } from "@/components/common/OptimizedImage";
import { canOptimize } from "@/lib/image";
import { XIcon } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useSiteLocale } from "@/hooks/useSiteLocale";

const DATE_LOCALE = { ko: "ko-KR", jp: "ja-JP", en: "en-US" } as const;
const OFFSET = 12;

// "2024-02-14" -> "2024년 2월" / "2024年2月" / "Feb 2024"
export const formatMonth = (takenOn: string | undefined, locale: keyof typeof DATE_LOCALE) => {
    if (!takenOn) return "";
    // Built from the parts and shown in UTC, so no time zone moves the month.
    const [, y, m] = /^(\d{4})-(\d{2})/.exec(takenOn) ?? [];
    if (!y || Number(m) < 1 || Number(m) > 12) return "";
    const date = new Date(Date.UTC(Number(y), Number(m) - 1, 1));
    return date.toLocaleDateString(DATE_LOCALE[locale], {
        year: "numeric",
        month: locale === "en" ? "short" : "long",
        timeZone: "UTC",
    });
};

// Name of a photo for screen readers: its title, else where and when it was taken.
export const photoLabel = (photo: Photo, locale: keyof typeof DATE_LOCALE) =>
    photo.title || [photo.location, formatMonth(photo.takenOn, locale)].filter(Boolean).join(" · ");

export const PhotoPopup = ({
    photo,
    onClose,
}: {
    photo: Photo;
    onClose: () => void;
}) => {
    const { locale } = useSiteLocale();
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [isOpening, setIsOpening] = useState(true);
    const [tip, setTip] = useState<{ x: number; y: number } | null>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const tipRef = useRef<HTMLDivElement>(null);

    const label = photoLabel(photo, locale);
    const caption = [photo.location, formatMonth(photo.takenOn, locale)]
        .filter(Boolean)
        .join(" · ");

    // The viewer shows a 1920px optimized copy, not the original. If that fails
    // the original is used, but only a few times per page (see takeFallback).
    const [failed, setFailed] = useState(false);
    const unoptimized = failed || !canOptimize(photo.thumbnail);
    const viewerProps = { src: photo.thumbnail, alt: "", width: 1920, height: 1280, unoptimized };

    useEffect(() => {
        const img = new window.Image();
        const done = () => {
            setImageLoaded(true);
            setTimeout(() => setIsOpening(false), 50);
        };
        img.onload = done;
        img.onerror = () => {
            if (!unoptimized && takeFallback()) setFailed(true);
            else done();
        };
        img.src = getImageProps(viewerProps).props.src;

        return () => {
            img.onload = null;
            img.onerror = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [photo.thumbnail, unoptimized]);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(onClose, 300);
    };

    // Follows the cursor, flipped to the other side near the photo's edge.
    const moveTip = (e: React.MouseEvent) => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return;
        const rect = wrapper.getBoundingClientRect();
        const tw = tipRef.current?.offsetWidth ?? 0;
        const th = tipRef.current?.offsetHeight ?? 0;
        let x = e.clientX - rect.left + OFFSET;
        let y = e.clientY - rect.top + OFFSET;
        if (x + tw > rect.width) x = e.clientX - rect.left - OFFSET - tw;
        if (y + th > rect.height) y = e.clientY - rect.top - OFFSET - th;
        setTip({ x: Math.max(0, x), y: Math.max(0, y) });
    };

    return (
        <DialogPrimitive.Portal>
        <DialogPrimitive.Content
            aria-describedby={undefined}
            onEscapeKeyDown={(e) => {
                e.preventDefault();
                handleClose();
            }}
            className={`fixed inset-0 z-50 flex items-center justify-center bg-black md:bg-black/80 transition-all duration-300 ${
                isClosing ? "opacity-0" : "opacity-100"
            }`}
            onClick={(e) => {
                if (e.target === e.currentTarget) handleClose();
            }}
        >
            <DialogPrimitive.Title className="sr-only">{label}</DialogPrimitive.Title>
            <div
                ref={wrapperRef}
                className={`group relative flex max-h-dvh max-w-full flex-col overflow-hidden md:max-h-[calc(100dvh-3rem)] md:w-[512px] md:rounded-lg md:shadow-lg transform transition-all duration-300 ${
                    isClosing
                        ? "scale-[.96] opacity-0"
                        : isOpening
                        ? "scale-[.96] opacity-0"
                        : "scale-100 opacity-100"
                }`}
            >
                {imageLoaded && (
                    <div className="min-h-0 overflow-auto">
                        <Image
                            {...viewerProps}
                            alt={label}
                            draggable={false}
                            className="block h-auto w-auto max-h-dvh max-w-full object-contain md:max-h-none md:w-full"
                            onMouseEnter={moveTip}
                            onMouseMove={moveTip}
                            onMouseLeave={() => setTip(null)}
                        />
                    </div>
                )}
                <button
                    type="button"
                    aria-label="Close"
                    className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-background text-muted-foreground opacity-0 transition-opacity group-hover:opacity-70 hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-70"
                    onMouseEnter={() => setTip(null)}
                    onClick={handleClose}
                >
                    <XIcon className="size-4" />
                </button>
                {caption && (
                    <>
                        <div
                            ref={tipRef}
                            aria-hidden
                            className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-md bg-foreground px-2.5 py-1.5 text-xs text-background [@media(hover:none)]:hidden"
                            style={{
                                transform: `translate(${tip?.x ?? 0}px, ${tip?.y ?? 0}px)`,
                                visibility: tip ? "visible" : "hidden",
                            }}
                        >
                            {caption}
                        </div>
                        <div className="pointer-events-none absolute inset-x-2 bottom-2 hidden justify-center [@media(hover:none)]:flex">
                            <span className="rounded-md bg-foreground px-2.5 py-1.5 text-xs text-background">
                                {caption}
                            </span>
                        </div>
                    </>
                )}
            </div>
        </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
    );
};
