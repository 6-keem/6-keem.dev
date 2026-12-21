import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Project } from "@/config/types";
import type { ReactNode } from "react";

interface Props {
    project: Project;
    // Shown instead of the plain title/description (inline editing).
    title?: ReactNode;
    desc?: ReactNode;
    // Shown instead of the tag chips (inline editing).
    tagChips?: ReactNode;
}

export function ProjectCard({
    project,
    title = project.title,
    desc = project.desc,
    tagChips,
}: Props) {
    const { startMonthString, endMonthString, tags, link } = project;
    const tagList = tags.split(",").map((item) => item.trim());

    return (
        <Card className="flex h-full flex-col overflow-hidden p-4 text-left shadow-none rounded-lg">
            <CardHeader className="p-0">
                <div>
                    <CardTitle className="flex items-center gap-1.5 text-base">
                        {title}
                        {link && (
                            <div className="size-1 rounded-full bg-green-500" />
                        )}
                    </CardTitle>
                    <CardDescription className="mt-1">
                        {startMonthString} - {endMonthString}
                    </CardDescription>
                    <CardDescription className="mb-1 mt-3">
                        {desc}
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent className="mt-auto flex p-0">
                <div className="mt-2 flex flex-wrap gap-1">
                    {tagChips ?? tagList.map((tag) => (
                        <Badge
                            className="rounded-full px-2 py-0.5 print:px-1 print:py-0.5 print:text-[8px] print:leading-tight"
                            variant="secondary"
                            key={tag}
                        >
                            {tag}
                        </Badge>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
