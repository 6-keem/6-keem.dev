import { useState, useEffect } from "react";
import { Photo } from "@/config/types";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { PhotoPopup, photoLabel } from "./PhotoPopup";
import { useSiteLocale } from "@/hooks/useSiteLocale";
import OptimizedImage from "@/components/common/OptimizedImage";

export const PhotoCard = ({ photo }: { photo: Photo; isVisible: boolean }) => {
    const { locale } = useSiteLocale();
    const label = photoLabel(photo, locale);
    const [isModalOpen, setModalOpen] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);

    const closeModal = () => setModalOpen(false);

    useEffect(() => {
        if (isModalOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [isModalOpen]);

    useEffect(() => {
        // Set shouldRender to true after a short delay
        // This ensures the component is mounted before trying to render the image
        const timer = setTimeout(() => setShouldRender(true), 50);
        return () => clearTimeout(timer);
    }, []);

    return (
        <>
            <DialogPrimitive.Root open={isModalOpen} onOpenChange={(open) => open && setModalOpen(true)}>
            <div className="break-inside-avoid">
                <DialogPrimitive.Trigger
                    aria-label={label}
                    className="group relative block w-full overflow-hidden rounded-lg shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                    <div className="pointer-events-none absolute inset-0 bg-black opacity-0 transition-opacity duration-300 group-hover:opacity-50"></div>
                    {shouldRender && (
                        <OptimizedImage
                            src={photo.thumbnail}
                            alt={label}
                            width={0}
                            height={0}
                            sizes="(max-width: 640px) calc(100vw - 40px), (max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
                            style={{
                                width: "100%",
                                height: "auto",
                                objectFit: "cover",
                                opacity: isLoaded ? 1 : 0,
                                transition: "opacity 0.5s ease-in-out",
                            }}
                            draggable="false"
                            onLoad={() => setIsLoaded(true)}
                        />
                    )}
                </DialogPrimitive.Trigger>
            </div>

            {isModalOpen && <PhotoPopup photo={photo} onClose={closeModal} />}
            </DialogPrimitive.Root>
        </>
    );
};
