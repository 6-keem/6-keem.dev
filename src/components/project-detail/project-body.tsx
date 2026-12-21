import { Suspense } from "react";

import { MDXComponent } from "../mdx";
import { GitRepo } from "@/components/about/git-repo";
import { ServiceLink } from "@/components/about/service-link";
import { Project } from "@/config/types";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getMdxOptions } from "@/lib/mdx-options";

interface Props {
    project: Project;
}

export const ProjectBody = ({ project }: Props) => {
    const { gitRepoUrl, link } = project;
    return (
        <Suspense fallback={<>Loading...</>}>
            <div className="prose project px-5 dark:prose-invert">
                {(link || gitRepoUrl) && (
                    <div className="mt-1 flex flex-wrap justify-center gap-4">
                        {gitRepoUrl && <GitRepo url={gitRepoUrl} />}
                        {link && <ServiceLink url={link} />}
                    </div>
                )}
                <MDXRemote
                    source={project.content}
                    options={{ mdxOptions: getMdxOptions("github-dark-dimmed") }}
                    components={MDXComponent}
                />
            </div>
        </Suspense>
    );
};
