import { Gallery } from "@/components/gallery/Gallery";
import { baseDomain, blogDesc, blogName } from "@/config/const";
import GalleryAdmin from "@/components/gallery/GalleryAdmin";
import { checkPermission } from "@/lib/auth";
import { EditSessionProvider } from "@/components/admin/edit-session";
import { GALLERY_FIELDS, getGalleryAdminRows, getPhotoList } from "@/lib/gallery";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    const title = `갤러리 | ${blogName}`;
    const url = `${baseDomain}/gallery`;

    return {
        title,
        description: blogDesc,
        alternates: { canonical: url },
        openGraph: {
            title,
            description: blogDesc,
            url,
        },
        twitter: {
            title,
            description: blogDesc,
        },
    };
}

export default async function GalleryPage() {
    const isAdmin = await checkPermission();
    const [photoList, adminRows] = await Promise.all([
        getPhotoList(),
        isAdmin ? getGalleryAdminRows() : null,
    ]);
    return (
        <EditSessionProvider isAdmin={isAdmin}>
            <Gallery
                photoList={photoList}
                admin={
                    adminRows && (
                        <GalleryAdmin
                            fields={GALLERY_FIELDS}
                            items={adminRows.items}
                            trash={adminRows.trash}
                        />
                    )
                }
            />
        </EditSessionProvider>
    );
}
