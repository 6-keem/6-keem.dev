import { Photo } from "@/config/types";
import { useState, useEffect, useRef } from "react";
import { XIcon } from "lucide-react";
import { useSiteLocale } from "@/hooks/useSiteLocale";

const DATE_LOCALE = { ko: "ko-KR", jp: "ja-JP", en: "en-US" } as const;
const OFFSET = 12;

// "2024-02-14" -> "2024년 2월" / "2024年2月" / "Feb 2024"
const formatMonth = (takenOn: string | undefined, locale: keyof typeof DATE_LOCALE) => {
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

    const caption = [photo.location, formatMonth(photo.takenOn, locale)]
        .filter(Boolean)
        .join(" · ");

    useEffect(() => {
        const img = new Image();
        img.onload = () => {
            setImageLoaded(true);
            setTimeout(() => setIsOpening(false), 50);
        };
        img.src = photo.thumbnail;

        return () => {
            img.onload = null;
        };
    }, [photo.thumbnail]);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(onClose, 300);
    };

    const closeRef = useRef(handleClose);
    useEffect(() => {
        closeRef.current = handleClose;
    });
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeRef.current();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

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
        <div
            role="dialog"
            aria-modal="true"
            aria-label={photo.title || caption || undefined}
            className={`fixed inset-0 z-50 flex items-center justify-center bg-black md:bg-black/80 transition-all duration-300 ${
                isClosing ? "opacity-0" : "opacity-100"
            }`}
            onClick={(e) => {
                if (e.target === e.currentTarget) handleClose();
            }}
        >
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
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={photo.thumbnail}
                            alt={photo.title}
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
        </div>
    );
};
