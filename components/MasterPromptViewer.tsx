"use client";

import { useMemo, memo } from "react";
import { CopyButton } from "./CopyButton";
import { MarkdownRenderer } from "./shared/MarkdownRenderer";

interface MasterPromptViewerProps {
    content: string;
}

interface ParsedPrompt {
    title: string;
    commandBlock: string;
    explanation: string;
    fullContent: string;
}

function parseMasterPrompt(content: string): { briefing: string; prompts: ParsedPrompt[] } {
    const lines = content.split('\n');

    // Extract briefing (everything before ### Prompt 1)
    const prompt1Index = lines.findIndex(line => line.match(/^###\s+Prompt\s+1/i));
    const briefing = prompt1Index > 0 ? lines.slice(0, prompt1Index).join('\n') : '';

    // Find all prompts (### Prompt X:)
    const promptMatches: ParsedPrompt[] = [];
    const promptRegex = /^###\s+Prompt\s+(\d+):\s*(.+)$/i;

    for (let i = 0; i < lines.length; i++) {
        const match = lines[i].match(promptRegex);
        if (match) {
            const promptNum = parseInt(match[1]);
            const title = match[2].trim();

            // Find the end of this prompt (next ### Prompt or end of content)
            let endIndex = i + 1;
            while (endIndex < lines.length && !lines[endIndex].match(promptRegex)) {
                endIndex++;
            }

            const promptLines = lines.slice(i, endIndex);
            const fullContent = promptLines.join('\n');

            // Extract command block
            const blockStartIdx = promptLines.findIndex(line =>
                line.includes('[COMMAND BLOCK START]')
            );
            const blockEndIdx = promptLines.findIndex(line =>
                line.includes('[COMMAND BLOCK END]')
            );

            let commandBlock = '';
            let explanation = '';

            if (blockStartIdx !== -1 && blockEndIdx !== -1) {
                // Extract content between markers (excluding the markers themselves)
                const blockLines = promptLines.slice(blockStartIdx + 1, blockEndIdx);
                commandBlock = blockLines.join('\n').trim();

                // Extract explanation (content after COMMAND BLOCK END)
                const afterBlockLines = promptLines.slice(blockEndIdx + 1);
                explanation = afterBlockLines.join('\n').trim();
            } else {
                // Fallback: entire content is the command block
                commandBlock = promptLines.slice(1).join('\n').trim();
            }

            promptMatches.push({
                title,
                commandBlock,
                explanation,
                fullContent
            });
        }
    }

    return { briefing, prompts: promptMatches };
}

// Memoized prompt card to prevent re-renders during scroll
const PromptCard = memo(({ prompt, idx }: { prompt: ParsedPrompt, idx: number }) => {
    return (
        <div
            className="bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 overflow-hidden"
        >
            {/* Prompt Header */}
            <div className="bg-gradient-to-r from-violet-50 to-fuchsia-50 dark:from-violet-900/20 dark:to-fuchsia-900/20 px-6 py-4 border-b border-zinc-200 dark:border-zinc-700">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                        Prompt {idx + 1}: {prompt.title}
                    </h3>
                    <CopyButton
                        content={prompt.commandBlock || prompt.fullContent}
                        label={`Copy Prompt ${idx + 1}`}
                    />
                </div>
            </div>

            {/* Command Block */}
            <div className="p-6">
                <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700/50 font-mono text-sm">
                    <MarkdownRenderer content={prompt.commandBlock || prompt.fullContent} />
                </div>

                {/* Explanation */}
                {prompt.explanation && (
                    <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-700">
                        <MarkdownRenderer content={prompt.explanation} />
                    </div>
                )}
            </div>
        </div>
    );
});

PromptCard.displayName = 'PromptCard';

export function MasterPromptViewer({ content }: MasterPromptViewerProps) {
    const parsed = useMemo(() => parseMasterPrompt(content), [content]);

    if (!content || content.trim() === '') {
        return (
            <div className="text-center py-8 text-zinc-400">
                No master prompt generated yet.
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Project Briefing */}
            {parsed.briefing && (
                <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-xl p-6 border border-zinc-200 dark:border-zinc-700/50">
                    <MarkdownRenderer content={parsed.briefing} />
                </div>
            )}

            {/* Individual Prompts */}
            {parsed.prompts.map((prompt, idx) => (
                <PromptCard key={idx} prompt={prompt} idx={idx} />
            ))}

            {/* Fallback if no prompts parsed */}
            {parsed.prompts.length === 0 && (
                <div className="bg-white dark:bg-zinc-800 rounded-xl p-6 border border-zinc-200 dark:border-zinc-700">
                    <MarkdownRenderer content={content} />
                </div>
            )}
        </div>
    );
}
