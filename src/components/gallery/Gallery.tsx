"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import GalleryContent from "./GalleryContent";
import GalleryHeader from "./GalleryHeader";
import { GALLERY_ENDPOINT } from "./GalleryAdmin";
import { useEditSession } from "@/components/admin/edit-session";
import { Photo } from "@/config/types";
import { cn } from "@/lib/utils";

export type Location = "Recently" | "Universal" | "Japan" | "Europe";

const shuffleArray = (array: Photo[], location?: Location) => {
    const filteredArray = location
        ? array.filter((photo) => photo.location === location)
        : array;

    return filteredArray
        .map((item) => ({ item, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ item }) => item);
};

const splitTags = (tags: string) =>
    tags.split(",").map((t) => t.trim()).filter(Boolean);

// The photo list with the edit session's pending changes applied, so the
// admin's preview shows what visitors will see after Save.
const applyPending = (photoList: Photo[], session: ReturnType<typeof useEditSession>): Photo[] => [
    ...session.created(GALLERY_ENDPOINT).map((c, i) => ({
        id: -(i + 1),
        thumbnail: c.values.thumbnail,
        title: c.values.title ?? "",
        location: c.values.location ?? "",
        takenOn: c.values.taken_on,
        tags: splitTags(c.values.tags ?? ""),
    })),
    ...photoList
        .filter((p) => !session.isRemoved(`${GALLERY_ENDPOINT}/${p.id}`))
        .map((p) => {
            const row = session.read(`${GALLERY_ENDPOINT}/${p.id}`, {
                title: p.title,
                location: p.location,
                taken_on: p.takenOn ?? "",
                tags: p.tags.join(", "),
            });
            return { ...p, title: String(row.title), location: String(row.location), takenOn: String(row.taken_on) || undefined, tags: splitTags(String(row.tags)) };
        }),
];

export const Gallery = ({ photoList: savedList, admin }: { photoList: Photo[]; admin?: ReactNode }) => {
    const session = useEditSession();
    // Visitors get the saved list as is. For the admin, keep the list's identity
    // stable while nothing changes so the gallery doesn't reshuffle on every render.
    const pendingKey = session.isAdmin ? JSON.stringify(applyPending(savedList, session)) : null;
    const photoList = useMemo<Photo[]>(
        () => (pendingKey ? JSON.parse(pendingKey) : savedList),
        [pendingKey, savedList]
    );
    const [currentLocation, setCurrentLocation] =
        useState<Location>("Universal");
    const [selectedPhotoList, setSelectedPhotoList] = useState<Photo[]>(
        shuffleArray(photoList)
    );

    useEffect(() => {
        if (currentLocation !== "Universal") setCurrentLocation("Universal");
    }, []);

    useEffect(() => {
        const selected =
            currentLocation === "Recently"
                ? photoList.slice(0, 20)
                : shuffleArray(photoList).slice(0, 20);
        setSelectedPhotoList(selected);
    }, [photoList, currentLocation]);

    return (
        <section
            className={cn(
                "mx-auto mt-12 w-full px-5",
                session.chrome ? "max-w-[1200px] md:px-6" : "md:px-8 lg:px-12 xl:px-16"
            )}
        >
            <GalleryHeader />
            {admin}
            {!session.chrome && <GalleryContent photoList={selectedPhotoList} />}
        </section>
    );
};
