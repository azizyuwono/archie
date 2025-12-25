"use client";

import * as React from "react";
import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
    History,
    ChevronLeft,
    ChevronRight,
    Trash2,
    Clock,
    X,
    FolderOpen,
} from "lucide-react";
import { type HistoryItem, formatHistoryDate } from "@/hooks/useHistory";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface HistorySidebarProps {
    history: HistoryItem[];
    onSelectItem: (item: HistoryItem) => void;
    onDeleteItem: (id: string) => void;
    onClearAll: () => void;
}

export const HistorySidebar = React.memo(HistorySidebarBase);

function HistorySidebarBase({
    history,
    onSelectItem,
    onDeleteItem,
    onClearAll,
}: HistorySidebarProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [focusedIndex, setFocusedIndex] = useState(-1);
    const sidebarRef = useRef<HTMLElement>(null);
    const itemsRef = useRef<(HTMLDivElement | null)[]>([]);

    // Handle keyboard navigation
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (!isOpen) return;

        switch (e.key) {
            case "Escape":
                setIsOpen(false);
                setFocusedIndex(-1);
                break;
            case "ArrowDown":
                e.preventDefault();
                setFocusedIndex(prev =>
                    prev < history.length - 1 ? prev + 1 : 0
                );
                break;
            case "ArrowUp":
                e.preventDefault();
                setFocusedIndex(prev =>
                    prev > 0 ? prev - 1 : history.length - 1
                );
                break;
            case "Enter":
                if (focusedIndex >= 0 && focusedIndex < history.length) {
                    onSelectItem(history[focusedIndex]);
                    setIsOpen(false);
                }
                break;
            case "Tab":
                // Focus trap: prevent tabbing out of sidebar
                if (!sidebarRef.current?.contains(document.activeElement)) {
                    return;
                }
                const focusableElements = sidebarRef.current?.querySelectorAll(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );
                if (focusableElements && focusableElements.length > 0) {
                    const first = focusableElements[0] as HTMLElement;
                    const last = focusableElements[focusableElements.length - 1] as HTMLElement;

                    if (e.shiftKey && document.activeElement === first) {
                        e.preventDefault();
                        last.focus();
                    } else if (!e.shiftKey && document.activeElement === last) {
                        e.preventDefault();
                        first.focus();
                    }
                }
                break;
        }
    }, [isOpen, history, focusedIndex, onSelectItem]);

    // Add/remove keyboard listener
    useEffect(() => {
        if (isOpen) {
            document.addEventListener("keydown", handleKeyDown);
            // Focus first element when opening
            const timer = setTimeout(() => {
                const firstButton = sidebarRef.current?.querySelector('button');
                firstButton?.focus();
            }, 100);
            return () => {
                document.removeEventListener("keydown", handleKeyDown);
                clearTimeout(timer);
            };
        }
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, handleKeyDown]);

    // Scroll focused item into view
    useEffect(() => {
        if (focusedIndex >= 0 && itemsRef.current[focusedIndex]) {
            itemsRef.current[focusedIndex]?.scrollIntoView({
                block: "nearest",
                behavior: "smooth"
            });
        }
    }, [focusedIndex]);

    return (
        <>
            {/* Toggle Button with Entry Animation */}
            <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: isOpen ? 0 : 1, x: isOpen ? -20 : 0 }}
                transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1], delay: 0.6 }}
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "fixed left-0 top-1/2 -translate-y-1/2 z-40",
                    "bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-zinc-200/50 dark:border-white/10 border-l-0",
                    "text-zinc-600 dark:text-zinc-300 p-2.5 rounded-r-lg shadow-lg",
                    "hover:bg-white dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white",
                    "transition-colors duration-200",
                    isOpen && "pointer-events-none"
                )}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Open history"
            >
                <div className="flex items-center gap-1">
                    <History className="h-4 w-4" />
                    <ChevronRight className="h-3 w-3" />
                </div>
                {history.length > 0 && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 400, damping: 20, delay: 0.8 }}
                        className="absolute -top-1.5 -right-1.5 bg-violet-600 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center shadow"
                    >
                        {history.length > 9 ? "9+" : history.length}
                    </motion.span>
                )}
            </motion.button>

            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/10 backdrop-blur-[2px] z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                ref={sidebarRef}
                role="dialog"
                aria-label="Generation History"
                aria-modal="true"
                className={cn(
                    "fixed left-0 top-0 h-full w-80 z-50",
                    "bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-r border-zinc-200/50 dark:border-white/10 shadow-2xl",
                    "transform transition-transform duration-300 ease-out",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                {/* Header */}
                <div className="p-4 border-b border-zinc-100 dark:border-white/5 bg-transparent">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                                <History className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
                            </div>
                            <div>
                                <h2 className="font-semibold text-zinc-900 dark:text-white">History</h2>
                                <p className="text-xs text-zinc-500">
                                    {history.length} saved project{history.length !== 1 ? "s" : ""}
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsOpen(false)}
                            className="rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white h-8 w-8"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* History List */}
                <div className="flex-1 overflow-y-auto p-3 space-y-2" style={{ maxHeight: "calc(100vh - 140px)" }}>
                    {history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center mb-4">
                                <FolderOpen className="h-6 w-6 text-zinc-400" />
                            </div>
                            <h3 className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">No projects yet</h3>
                            <p className="text-sm text-zinc-500 max-w-[180px]">
                                Generated PRDs will be saved here automatically
                            </p>
                        </div>
                    ) : (
                        history.map((item, index) => (
                            <div
                                key={item.id}
                                ref={el => { itemsRef.current[index] = el; }}
                                role="button"
                                tabIndex={0}
                                aria-label={`Load ${item.inputs.appName || "Untitled"} project`}
                                className={cn(
                                    "group relative bg-zinc-50 dark:bg-zinc-800/50 rounded-lg p-3 hover:bg-white dark:hover:bg-zinc-800 hover:shadow-md hover:border-zinc-200 dark:hover:border-zinc-700 border border-transparent transition-all duration-200 cursor-pointer ease-out hover:-translate-y-0.5",
                                    "focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-1 dark:focus:ring-offset-zinc-900",
                                    focusedIndex === index && "bg-violet-50 dark:bg-violet-900/30 ring-2 ring-violet-400"
                                )}
                                onClick={() => {
                                    onSelectItem(item);
                                    setIsOpen(false);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        onSelectItem(item);
                                        setIsOpen(false);
                                    }
                                }}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-medium text-sm text-zinc-900 dark:text-white truncate">
                                            {item.inputs.appName || "Untitled"}
                                        </h3>
                                        <p className="text-xs text-zinc-500 truncate mt-0.5">
                                            {item.inputs.pitch || "No description"}
                                        </p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <span className="flex items-center gap-1 text-xs text-zinc-400">
                                                <Clock className="h-3 w-3" />
                                                {formatHistoryDate(item.timestamp)}
                                            </span>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 rounded-sm opacity-0 group-hover:opacity-100 hover:bg-red-100 hover:text-red-600 transition-all"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteItem(item.id);
                                        }}
                                    >
                                        <X className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                {history.length > 0 && (
                    <div className="p-3 border-t border-zinc-100 dark:border-zinc-800">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onClearAll}
                            className="w-full rounded-lg text-zinc-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                        >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Clear all
                        </Button>
                    </div>
                )}
            </aside>
        </>
    );
}


