"use client";

import { useState } from "react";

import { Button } from "../ui/button";
import { toast } from "sonner";
import useWatchTimeout from "@/hooks/useWatchTimeout";
import { Check, Copy, Link } from "lucide-react";

interface ButtonProps {
    size?: number;
    className?: string;
    url?: string;
    variant?: "outline" | "default";
    icon?: "copy" | "link";
    label?: string;
}

const CopyLinkButton = ({
    size = 16,
    className,
    url,
    variant = "outline",
    icon = "copy",
    label = "Copy",
}: ButtonProps) => {
    const [copied, setCopied] = useState(false);

    useWatchTimeout(copied, 3000, () => {
        setCopied(false);
    });

    const handleCopy = async () => {
        const copyUrl = url ? url : window.document.location.href;
        try {
            await navigator.clipboard.writeText(copyUrl);
            setCopied(true);
            toast.success("Successfully Copied");
        } catch (e) {
            console.error(e);
            toast.error("Copy Failed");
        }
    };

    return (
        <Button
            variant={variant}
            size="icon"
            onClick={handleCopy}
            className={className}
        >
            <span className="sr-only">{label}</span>
            {copied ? <Check size={size} /> : icon === "link" ? <Link size={size} /> : <Copy size={size} />}
        </Button>
    );
};

export default CopyLinkButton;
