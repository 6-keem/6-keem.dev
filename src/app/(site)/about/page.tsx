import { baseDomain, defaultShareImage } from "@/config/const";
import { Metadata } from "next";
import { redirect } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
    const title = "김상준 | 풀스택 개발자";
    const url = `${baseDomain}/about/ko`;

    return {
        title,
        alternates: { canonical: url },
        openGraph: {
            images: [defaultShareImage],
            title,
            url,
        },
        twitter: {
            images: [defaultShareImage],
            title,
        },
    };
}

export default function AboutPage() {
    return redirect("/about/ko");
}
