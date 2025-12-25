"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
    ArrowLeft,
    Loader2,
    Eye,
    Pencil,
    Info,
    FileText,
    Wand2,
    Undo2,
    Redo2,
} from "lucide-react";
import { MarkdownRenderer } from "./shared/MarkdownRenderer";
import { TableOfContents } from "./TableOfContents";
import { cn } from "@/lib/utils";
import { useUndoRedo } from "@/hooks/useUndoRedo";
import { springs } from "@/lib/design-system";


interface PRDReviewPanelProps {
    prdContent: string;
    onPRDChange: (content: string) => void;
    onGenerateAssets: () => void;
    onBack: () => void;
    isGenerating: boolean;
    onPrefetch?: () => void;
}

export function PRDReviewPanel({
    prdContent,
    onPRDChange,
    onGenerateAssets,
    onBack,
    isGenerating,
    onPrefetch,
}: PRDReviewPanelProps) {
    const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");

    // Undo/Redo hook with shorter debounce for better UX
    const undoRedo = useUndoRedo(prdContent, { maxHistory: 30, debounceMs: 300 });

    // Use ref to track prdContent without triggering the upstream sync effect
    const prdContentRef = useRef(prdContent);
    useEffect(() => {
        prdContentRef.current = prdContent;
    }, [prdContent]);

    // DONE: Removed sync effect to prevent infinite loops.
    // The editor will strictly follow its own internal state, 
    // and only initialize from props once (or when key changes).

    // REVISED STRATEGY: 
    // `useUndoRedo` manages the master state.
    // `onPRDChange` is just a callback to inform parent.
    // Streaming updates should call `undoRedo.syncValue`.

    // Track if change is from internal edit or external streaming
    const isInternalChange = useRef(false);

    // Sync streaming updates from prdContent to undoRedo
    // ONLY if it's an external change (not from our own edits)
    useEffect(() => {
        // Skip if this is from our own edit
        if (isInternalChange.current) {
            isInternalChange.current = false;
            return;
        }

        // Only sync if prdContent actually changed from outside
        if (prdContent !== undoRedo.value) {
            undoRedo.syncValue(prdContent);
        }
    }, [prdContent]); // Intentionally omit undoRedo to avoid loops

    // Propagate undoRedo changes UP to parent
    // But mark it as internal to prevent loop
    useEffect(() => {
        // Compare against ref to avoid dependency cycle
        // AND ensure we don't accidentally sync back during generation (optimization)
        if (undoRedo.value !== prdContentRef.current && !isGenerating) {
            isInternalChange.current = true; // Mark as internal before calling parent
            onPRDChange(undoRedo.value);
        }
    }, [undoRedo.value, onPRDChange, isGenerating]);

    // Handle local edits with undo tracking
    const handleContentChange = useCallback((newContent: string) => {
        console.log('[DEBUG] Content changed, length:', newContent.length);
        undoRedo.setValue(newContent);
        // onPRDChange will be called by useEffect when undoRedo.value changes
    }, [undoRedo]);

    // Handle undo with parent sync
    const handleUndo = useCallback(() => {
        console.log('[DEBUG] Undo clicked!', { canUndo: undoRedo.canUndo, past: undoRedo.historyLength });
        undoRedo.undo();
        // State sync handled by useEffect below
    }, [undoRedo]);

    // Handle redo with parent sync
    const handleRedo = useCallback(() => {
        console.log('[DEBUG] Redo clicked!', { canRedo: undoRedo.canRedo });
        undoRedo.redo();
        // State sync handled by useEffect below
    }, [undoRedo]);

    // Memoize stats
    const stats = useMemo(() => {
        const chars = prdContent.length;
        const lines = prdContent.split('\n').length;
        const words = prdContent.trim().split(/\s+/).filter(Boolean).length;
        return { chars, lines, words };
    }, [prdContent]);

    // Predictive Prefetching DISABLED - was causing unwanted generation
    // The prefetch was calling generateCodeAssets which is wrong
    // Assets should ONLY generate when user explicitly clicks "Generate Assets"
    /*
    useEffect(() => {
        if (!onPrefetch) return;

        const timeout = setTimeout(() => {
            if (prdContent.length > 50 && !isGenerating) {
                onPrefetch();
            }
        }, 1500);

        return () => clearTimeout(timeout);
    }, [prdContent, onPrefetch, isGenerating]);
    */

    return (
        <Card className="glass-panel overflow-hidden rounded-2xl">
            <CardHeader className="bg-transparent border-b border-zinc-200/50 dark:border-white/10 pb-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-zinc-900 rounded-lg flex items-center justify-center">
                            <FileText className="h-4 w-4 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-lg font-semibold text-zinc-900 dark:text-white tracking-tight">
                                Review your PRD
                            </CardTitle>
                            <p className="text-xs text-zinc-400 mt-0.5">
                                Make edits before generating code assets
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Undo/Redo Buttons - Enhanced UI */}
                        <div className="flex items-center bg-white dark:bg-zinc-800/50 rounded-lg p-1 gap-1 shadow-sm border border-zinc-200/50 dark:border-zinc-700/50">
                            <motion.button
                                type="button"
                                onClick={handleUndo}
                                disabled={!undoRedo.canUndo || isGenerating}
                                whileHover={undoRedo.canUndo && !isGenerating ? { scale: 1.05 } : {}}
                                whileTap={undoRedo.canUndo && !isGenerating ? { scale: 0.95 } : {}}
                                transition={springs.snappy}
                                className={cn(
                                    "p-2 rounded-md transition-all duration-200",
                                    undoRedo.canUndo && !isGenerating
                                        ? "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700/70 active:bg-zinc-200 dark:active:bg-zinc-600"
                                        : "text-zinc-300 dark:text-zinc-600 cursor-not-allowed opacity-50"
                                )}
                                title={`Undo (Ctrl+Z)${undoRedo.canUndo ? ` · ${undoRedo.historyLength} in history` : ''}`}
                            >
                                <Undo2 className="h-4 w-4" />
                            </motion.button>

                            {/* Divider */}
                            <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-700" />

                            <motion.button
                                type="button"
                                onClick={handleRedo}
                                disabled={!undoRedo.canRedo || isGenerating}
                                whileHover={undoRedo.canRedo && !isGenerating ? { scale: 1.05 } : {}}
                                whileTap={undoRedo.canRedo && !isGenerating ? { scale: 0.95 } : {}}
                                transition={springs.snappy}
                                className={cn(
                                    "p-2 rounded-md transition-all duration-200",
                                    undoRedo.canRedo && !isGenerating
                                        ? "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700/70 active:bg-zinc-600 dark:active:bg-zinc-600"
                                        : "text-zinc-300 dark:text-zinc-600 cursor-not-allowed opacity-50"
                                )}
                                title="Redo (Ctrl+Shift+Z)"
                            >
                                <Redo2 className="h-4 w-4" />
                            </motion.button>
                        </div>

                        {/* View Mode Toggle */}
                        <div className="flex bg-zinc-100 dark:bg-zinc-800 rounded-lg p-1">
                            <motion.button
                                onClick={() => setViewMode("edit")}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                transition={springs.snappy}
                                className={cn(
                                    "px-3 py-1.5 text-sm font-medium rounded-md transition-all flex items-center gap-1.5",
                                    viewMode === "edit"
                                        ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm"
                                        : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
                                )}
                            >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit
                            </motion.button>
                            <motion.button
                                onClick={() => setViewMode("preview")}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                transition={springs.snappy}
                                className={cn(
                                    "px-3 py-1.5 text-sm font-medium rounded-md transition-all flex items-center gap-1.5",
                                    viewMode === "preview"
                                        ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm"
                                        : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
                                )}
                            >
                                <Eye className="h-3.5 w-3.5" />
                                Preview
                            </motion.button>
                        </div>
                    </div>
                </div>

                {/* Info Banner */}
                <div className="mt-4 p-3 bg-sky-50 dark:bg-sky-900/20 border border-sky-100 dark:border-sky-800/50 rounded-xl flex items-start gap-3">
                    <Info className="h-4 w-4 text-sky-600 dark:text-sky-400 mt-0.5 flex-shrink-0" />
                    <div>
                        <p className="text-sm text-sky-800 dark:text-sky-300">
                            This PRD will be the foundation for your coding prompts.
                            Fix any ambiguities (like &quot;React/Vue&quot; → your actual choice) before proceeding.
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="p-5 sm:p-6 space-y-4">
                {viewMode === "edit" ? (
                    <Textarea
                        value={undoRedo.value}
                        onChange={(e) => handleContentChange(e.target.value)}
                        placeholder="Refine your PRD here..."
                        className="min-h-[400px] font-mono text-sm bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 rounded-lg focus:border-violet-400 dark:focus:border-violet-500 focus:ring-violet-400/20 resize-none placeholder:text-zinc-400 dark:placeholder:text-zinc-600 dark:text-zinc-100"
                        disabled={isGenerating}
                    />
                ) : (
                    <>
                        {/* Responsive Grid Layout: Content + ToC */}
                        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
                            {/* Main PRD Content */}
                            <div className="bg-white dark:bg-zinc-800 rounded-xl p-6 border border-zinc-200 dark:border-zinc-700 max-h-[700px] overflow-y-auto shadow-sm">
                                <MarkdownRenderer content={prdContent} />
                            </div>

                            {/* Table of Contents - Desktop (Sticky) */}
                            <div className="hidden lg:block">
                                <TableOfContents content={prdContent} />
                            </div>
                        </div>

                        {/* Table of Contents - Mobile (Floating) */}
                        <div className="lg:hidden">
                            <TableOfContents content={prdContent} />
                        </div>
                    </>
                )}

                {/* Stats Bar with History Count */}
                <div className="flex justify-between items-center text-xs text-zinc-400 px-1">
                    <div className="flex gap-4">
                        <span>{stats.words.toLocaleString()} words</span>
                        <span>{stats.chars.toLocaleString()} characters</span>
                        {undoRedo.historyLength > 0 && (
                            <span className="text-violet-400">{undoRedo.historyLength} edits</span>
                        )}
                    </div>
                    <span>{stats.lines} lines</span>
                </div>

                {/* Progress Bar Removed per user request */}

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                    <Button
                        variant="outline"
                        onClick={onBack}
                        disabled={isGenerating}
                        className="rounded-xl border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                    </Button>

                    <Button
                        onClick={onGenerateAssets}
                        disabled={isGenerating || !prdContent.trim()}
                        className={cn(
                            "flex-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200",
                            "text-white dark:text-zinc-900",
                            "disabled:opacity-50"
                        )}
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin will-change-transform" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Wand2 className="h-4 w-4 mr-2" />
                                Generate Coding Assets
                            </>
                        )}
                    </Button>
                </div>
            </CardContent>
        </Card >
    );
}

