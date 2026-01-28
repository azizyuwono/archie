"use client";

import React, { useMemo, useState, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css"; // Syntax highlighting theme
import { cn } from "@/lib/utils";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";

interface MarkdownRendererProps {
    content: string;
    className?: string;
}

/**
 * Shared markdown renderer component with consistent styling.
 * Now Enchanted™ with GFM Tables and Syntax Highlighting.
 */
export function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
    // Track copied sections
    const [copiedSection, setCopiedSection] = useState<string | null>(null);

    // Copy section handler
    const handleCopySection = useCallback(async (heading: string) => {
        // Extract section content for copying
        const extractSectionContent = (targetHeading: string): string => {
            const lines = content.split('\n');
            let capturing = false;
            const capturedLines: string[] = [];

            // Find heading level
            const headingMatch = targetHeading.match(/^(#+)/);
            if (!headingMatch) return '';
            const headingLevel = headingMatch[1].length;

            for (const line of lines) {
                // Start capturing when we hit the target heading
                if (line.trim().startsWith(targetHeading.trim())) {
                    capturing = true;
                    capturedLines.push(line);
                    continue;
                }

                // Stop at next same-level heading
                if (capturing) {
                    const currentHeadingMatch = line.match(/^(#+)\s/);
                    if (currentHeadingMatch && currentHeadingMatch[1].length <= headingLevel) {
                        break;
                    }
                    capturedLines.push(line);
                }
            }

            return capturedLines.join('\n').trim();
        };

        const sectionContent = extractSectionContent(heading);
        if (!sectionContent) {
            toast.error('Could not extract section');
            return;
        }

        try {
            await navigator.clipboard.writeText(sectionContent);
            setCopiedSection(heading);
            toast.success(`Copied ${heading}`);
            setTimeout(() => setCopiedSection(null), 2000);
        } catch {
            toast.error('Failed to copy');
        }
    }, [content]);

    // Memoize components to prevent recreation on every render
    const components: Components = useMemo(() => {
        // Helper to create slugs from header text
        const slugify = (text: string) => {
            return text
                .toString()
                .toLowerCase()
                .trim()
                .replace(/\s+/g, '-')
                .replace(/[^\w\-]+/g, '')
                .replace(/\-\-+/g, '-');
        };

        return {
            h1: ({ children }) => {
                const text = String(children);
                const id = `heading-${slugify(text)}`;
                return (
                    <h1 id={id} className="text-xl font-bold text-zinc-900 dark:text-white mb-4 mt-6 first:mt-0 pb-2 border-b border-zinc-100 dark:border-zinc-700">
                        {children}
                    </h1>
                );
            },
            h2: ({ children }) => {
                const text = String(children);
                const id = `heading-${slugify(text)}`;
                return (
                    <h2 id={id} className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-3 mt-6">
                        {children}
                    </h2>
                );
            },
            h3: ({ children, ...props }) => {
                // Check if this is a "Prompt X:" heading
                const headingText = String(children);
                const isPromptSection = /^Prompt \d+:/i.test(headingText);

                if (isPromptSection) {
                    const fullHeading = `### ${headingText}`;
                    const isCopied = copiedSection === fullHeading;

                    return (
                        <div className="relative group">
                            <h3 className="text-base font-medium text-zinc-700 dark:text-zinc-300 mb-2 mt-4 pr-10" {...props}>
                                {children}
                            </h3>
                            <button
                                onClick={() => handleCopySection(fullHeading)}
                                className={cn(
                                    "absolute right-0 top-1 p-1.5 rounded-md transition-all",
                                    "opacity-0 group-hover:opacity-100",
                                    "hover:bg-zinc-100 dark:hover:bg-zinc-800",
                                    isCopied && "opacity-100"
                                )}
                                title="Copy this prompt"
                            >
                                {isCopied ? (
                                    <Check className="h-4 w-4 text-emerald-500" />
                                ) : (
                                    <Copy className="h-4 w-4 text-zinc-400" />
                                )}
                            </button>
                        </div>
                    );
                }

                return (
                    <h3 className="text-base font-medium text-zinc-700 dark:text-zinc-300 mb-2 mt-4" {...props}>
                        {children}
                    </h3>
                );
            },
            p: ({ children }) => (
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4 leading-relaxed">
                    {children}
                </p>
            ),
            ul: ({ children }) => (
                <ul className="list-disc list-outside ml-4 space-y-1.5 mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                    {children}
                </ul>
            ),
            ol: ({ children }) => (
                <ol className="list-decimal list-outside ml-4 space-y-1.5 mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                    {children}
                </ol>
            ),
            li: ({ children }) => (
                <li className="leading-relaxed">{children}</li>
            ),
            // Table components for GFM
            table: ({ children }) => (
                <div className="overflow-x-auto mb-6 rounded-lg border border-zinc-200 dark:border-zinc-700 shadow-sm">
                    <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-700">
                        {children}
                    </table>
                </div>
            ),
            thead: ({ children }) => (
                <thead className="bg-zinc-50 dark:bg-zinc-800">{children}</thead>
            ),
            tbody: ({ children }) => (
                <tbody className="bg-white dark:bg-zinc-900 divide-y divide-zinc-100 dark:divide-zinc-800">{children}</tbody>
            ),
            tr: ({ children }) => (
                <tr className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/50 transition-colors">{children}</tr>
            ),
            th: ({ children }) => (
                <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    {children}
                </th>
            ),
            td: ({ children }) => (
                <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300 whitespace-nowrap">
                    {children}
                </td>
            ),
            // Code Block Handling
            code({ className, children, ...props }: React.ComponentPropsWithoutRef<'code'>) {
                const match = /language-(\w+)/.exec(className || "");
                const isInline = !match && !String(children).includes("\n");

                if (isInline) {
                    return (
                        <code className="bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 px-1.5 py-0.5 rounded text-xs font-mono font-medium" {...props}>
                            {children}
                        </code>
                    );
                }

                return (
                    <code className={cn(className, "text-sm")} {...props}>
                        {children}
                    </code>
                );
            },
            pre: ({ children }) => (
                <pre className="bg-[#0d1117] text-zinc-100 p-4 rounded-xl overflow-x-auto mb-4 border border-zinc-800 shadow-sm">
                    {children}
                </pre>
            ),
            strong: ({ children }) => (
                <strong className="font-semibold text-zinc-900 dark:text-white">
                    {children}
                </strong>
            ),
            hr: () => <hr className="border-zinc-200 dark:border-zinc-700 my-6" />,
            blockquote: ({ children }) => (
                <blockquote className="border-l-4 border-violet-200 dark:border-violet-700 pl-4 py-1 my-4 italic text-zinc-600 dark:text-zinc-400 bg-violet-50/30 dark:bg-violet-900/20 rounded-r-lg">
                    {children}
                </blockquote>
            )
        };
    }, [copiedSection, handleCopySection]);

    return (
        <article className={`prose prose-sm prose-zinc max-w-none ${className}`}>
            <ReactMarkdown
                components={components}
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
            >
                {content}
            </ReactMarkdown>
        </article>
    );
}

// Export memoized version to prevent re-renders
export default React.memo(MarkdownRenderer);
