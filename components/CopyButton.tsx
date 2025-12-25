"use client";

import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "@/components/ui/sonner";

interface CopyButtonProps {
    content: string;
    label?: string;
}

export function CopyButton({ content, label = "Copy" }: CopyButtonProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(content);
            setCopied(true);
            toast.success("Copied to clipboard");
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy:", err);
            toast.error("Failed to copy");
        }
    };

    return (
        <Button
            onClick={handleCopy}
            variant="outline"
            size="sm"
            className={`gap-1.5 rounded-lg h-8 text-xs transition-all ${copied
                ? "bg-emerald-50 dark:bg-emerald-900/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300"
                : "bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300"
                }`}
        >
            {copied ? (
                <>
                    <Check className="h-3.5 w-3.5" />
                    Copied
                </>
            ) : (
                <>
                    <Copy className="h-3.5 w-3.5" />
                    {label}
                </>
            )}
        </Button>
    );
}
