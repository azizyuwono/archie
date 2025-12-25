"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { List } from "lucide-react";

interface TOCItem {
    id: string;
    text: string;
    level: number;
}

interface TableOfContentsProps {
    content: string;
    className?: string;
}

/**
 * Automatic Table of Contents generator
 * Parses H1/H2 headers and creates smooth-scrolling navigation
 */
export function TableOfContents({ content, className }: TableOfContentsProps) {
    const [isOpen, setIsOpen] = useState(false);

    // Parse headers from markdown content
    const tocItems = useMemo(() => {
        const items: TOCItem[] = [];
        const lines = content.split("\n");

        const slugify = (text: string) => {
            return text
                .toLowerCase()
                .trim()
                .replace(/\s+/g, '-')
                .replace(/[^\w\-]+/g, '')
                .replace(/\-\-+/g, '-');
        };

        lines.forEach((line) => {
            const h1Match = line.match(/^#\s+(.+)/);
            const h2Match = line.match(/^##\s+(.+)/);

            if (h1Match) {
                const text = h1Match[1].trim();
                items.push({
                    id: `heading-${slugify(text)}`,
                    text,
                    level: 1,
                });
            } else if (h2Match) {
                const text = h2Match[1].trim();
                items.push({
                    id: `heading-${slugify(text)}`,
                    text,
                    level: 2,
                });
            }
        });

        return items;
    }, [content]);

    const handleClick = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            // Get the scroll container
            const container = element.closest('.overflow-y-auto');
            if (container) {
                // Calculate precise position
                const containerRect = container.getBoundingClientRect();
                const elementRect = element.getBoundingClientRect();

                // Current scroll position
                const currentScroll = container.scrollTop;

                // Element position relative to viewport
                const elementTop = elementRect.top - containerRect.top;

                // Target scroll position (with small top padding)
                const targetScroll = currentScroll + elementTop - 16;

                container.scrollTo({
                    top: targetScroll,
                    behavior: "smooth",
                });
            } else {
                // Fallback for edge cases
                element.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }
        setIsOpen(false);
    };

    if (tocItems.length === 0) return null;

    return (
        <>
            {/* Mobile Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden fixed bottom-6 right-6 z-50 p-3 bg-violet-600 text-white rounded-full shadow-lg hover:bg-violet-700 transition-colors"
                aria-label="Toggle Table of Contents"
            >
                <List className="h-5 w-5" />
            </button>

            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Table of Contents */}
            <nav
                className={cn(
                    "bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 shadow-sm",
                    "lg:block fixed lg:sticky bottom-0 left-0 right-0 lg:top-24 w-full lg:w-64",
                    "transform transition-transform lg:transform-none z-40",
                    isOpen ? "translate-y-0" : "translate-y-full lg:translate-y-0",
                    "max-h-[70vh] lg:max-h-[calc(100vh-8rem)] overflow-y-auto",
                    className
                )}
            >
                <div className="flex items-center gap-2 mb-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                    <List className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                        Contents
                    </h3>
                </div>

                <ul className="space-y-1.5">
                    {tocItems.map((item) => (
                        <li key={item.id}>
                            <button
                                onClick={() => handleClick(item.id)}
                                className={cn(
                                    "w-full text-left px-3 py-1.5 rounded-md text-sm transition-all",
                                    "hover:bg-violet-50 dark:hover:bg-violet-900/30",
                                    "text-zinc-600 dark:text-zinc-400",
                                    item.level === 2 && "ml-4"
                                )}
                            >
                                <span className="line-clamp-2">{item.text}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>
        </>
    );
}
