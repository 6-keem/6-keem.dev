import React, { Children, isValidElement } from "react";

import { cn } from "@/lib/utils";

export interface ReferenceItem {
    title: string;
    url: string;
    author?: string;
    site?: string;
    date?: string;
}

interface ReferencesProps {
    items?: ReferenceItem[];
    numbered?: boolean;
    title?: string;
    children?: React.ReactNode;
}

interface RefProps {
    title?: string;
    url?: string;
    author?: string;
    site?: string;
    date?: string;
}

export const Ref = (_props: RefProps) => null;

const getHostname = (url: string) => {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return url;
    }
};

const isTruthyBool = (v: unknown) => {
    if (v === true) return true;
    if (typeof v === "string") return v === "" || v.toLowerCase() === "true";
    return false;
};

const collectFromChildren = (children: React.ReactNode): ReferenceItem[] => {
    const out: ReferenceItem[] = [];

    const walk = (node: React.ReactNode) => {
        Children.forEach(node, (child) => {
            if (!isValidElement(child)) return;
            const p = child.props as RefProps & { children?: React.ReactNode };
            if (p?.title && p?.url) {
                out.push({
                    title: p.title,
                    url: p.url,
                    author: p.author,
                    site: p.site,
                    date: p.date,
                });
            }
            if (p?.children) walk(p.children);
        });
    };

    walk(children);
    return out;
};

export const References = ({
    items,
    numbered,
    title = "참고자료",
    children,
}: ReferencesProps) => {
    const resolved = items?.length ? items : collectFromChildren(children);
    if (!resolved.length) return null;

    const showNumbers = isTruthyBool(numbered);

    return (
        <section className="not-prose mt-[65px] mb-10 border-t border-foreground-100 pt-3">
            <h2 className="mb-4 text-sm font-normal text-muted-foreground">
                {title}
            </h2>
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
                {resolved.map((item, idx) => {
                    const meta = [item.author, item.site, item.date]
                        .filter(Boolean)
                        .join(" · ");
                    return (
                        <li
                            key={`${item.url}-${idx}`}
                            className="m-0 flex list-none gap-3 p-0 text-base leading-6 before:hidden marker:hidden"
                        >
                            {showNumbers && (
                                <span className="shrink-0 select-none tabular-nums text-muted-foreground">
                                    [{idx + 1}]
                                </span>
                            )}
                            <span className={cn("flex min-w-0 flex-col wrap-anywhere", !showNumbers && "pl-5")}>
                                <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    className="font-semibold text-foreground underline-offset-4 hover:underline"
                                >
                                    {item.title}
                                </a>
                                {meta && (
                                    <span className="text-sm leading-[21px] text-muted-foreground">
                                        {meta}
                                    </span>
                                )}
                                <span className="text-sm leading-[21px] text-muted-foreground">
                                    {getHostname(item.url)} ↗
                                </span>
                            </span>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
};
