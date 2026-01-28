"use client";

import { useState, forwardRef, useImperativeHandle } from "react";
import * as React from "react";
import { motion } from "framer-motion";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
    Sparkles,
    Palette,
    Code2,
    Lightbulb,
    Rocket,
    Loader2,
    Cpu,
    AlertCircle,
    RotateCcw,
    Monitor,
    Smartphone,
    Laptop,
    Layers,
    Shield,
    Zap,
    Brain,
    Gauge,
} from "lucide-react";
import { cn, debounce } from "@/lib/utils";
import type { AIModel } from "@/lib/ai-service";
import { APP_CONFIG } from "@/lib/config";
import { interactionEffects, springs } from "@/lib/design-system";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export interface InputPanelRef {
    flushDebounce: () => void;
    getLocalData: () => InputPanelProps['formData'];
}

interface InputPanelProps {
    formData: {
        appName: string;
        pitch: string;
        vibe: string;
        customVibe: string;
        techStack: string;
        constraints: string;
        platform: string;
        model: AIModel;
    };
    onChange: (field: string, value: string) => void;
    onGenerate: () => void;
    onReset: () => void;
    isGenerating: boolean;
    hasGeminiKey: boolean;
}

const VIBE_PRESETS = [
    { id: "minimalist", label: "Minimal", emoji: "✨" },
    { id: "dark-luxury", label: "Dark & Sleek", emoji: "🌙" },
    { id: "glassmorphism", label: "Glassmorphic", emoji: "💎" },
    { id: "cyberpunk", label: "Cyberpunk", emoji: "🌆" },
    { id: "neobrutalism", label: "Bold & Playful", emoji: "🎨" },
    { id: "retro", label: "Retro", emoji: "📺" },
];

export const InputPanel = forwardRef<InputPanelRef, InputPanelProps>((
    {
        formData,
        onChange,
        onGenerate,
        onReset,
        isGenerating,
        hasGeminiKey,
    },
    ref
) => {
    // Local state for immediate UI feedback (Zero Lag)
    const [localData, setLocalData] = useState(formData);
    const [lastGenerateTime, setLastGenerateTime] = useState(0);
    const COOLDOWN_MS = APP_CONFIG.GENERATE_COOLDOWN_MS;

    // Sync local state when parent prop changes (e.g. History Load, Reset)
    // We use a ref to track if the update came from us to avoid loops
    const isLocalUpdate = React.useRef(false);

    React.useEffect(() => {
        if (!isLocalUpdate.current) {
            setLocalData(formData);
        }
        isLocalUpdate.current = false;
    }, [formData]);

    // Debounced Global Sync - reduced delay for better UX
    const debouncedSync = React.useMemo(
        () =>
            // eslint-disable-next-line react-hooks/refs
            debounce((field: string, value: string) => {
                isLocalUpdate.current = true;
                onChange(field, value);
            }, 500), // 500ms = smooth typing + reduced context updates
        [onChange]
    );

    // Expose flush method and data getter to parent via ref
    useImperativeHandle(ref, () => ({
        flushDebounce() {
            // Force immediate sync of all local changes
            (Object.keys(localData) as Array<keyof typeof localData>).forEach((field) => {
                if (localData[field] !== formData[field]) {
                    isLocalUpdate.current = true;
                    onChange(field, localData[field]);
                }
            });
        },
        getLocalData() {
            // Return current local data directly (bypasses closure issues)
            return localData;
        },
    }), [localData, formData, onChange]);

    // Local Handler
    const handleLocalChange = (field: string, value: string) => {
        setLocalData((prev) => ({ ...prev, [field]: value }));
        debouncedSync(field, value);
    };

    const handleVibeChipClick = (preset: typeof VIBE_PRESETS[0]) => {
        const currentVibe = localData.customVibe || "";
        const presetText = preset.label;
        let newCustomVibe = currentVibe;

        if (currentVibe && !currentVibe.toLowerCase().includes(preset.label.toLowerCase())) {
            newCustomVibe = `${currentVibe}, ${presetText}`;
        } else if (!currentVibe) {
            newCustomVibe = presetText;
        }

        // Immediate update for chips
        handleLocalChange("customVibe", newCustomVibe);
        handleLocalChange("vibe", "custom");
    };

    const isVibeActive = (preset: typeof VIBE_PRESETS[0]) => {
        const currentVibe = localData.customVibe?.toLowerCase() || "";
        return currentVibe.includes(preset.label.toLowerCase());
    };

    const handleGenerate = () => {
        const now = Date.now();
        if (now - lastGenerateTime < COOLDOWN_MS) return;
        setLastGenerateTime(now);
        onGenerate();
    };

    const canGenerate =
        localData.appName.trim() &&
        localData.pitch.trim() &&
        ((localData.vibe && localData.vibe !== "custom") || (localData.vibe === "custom" && localData.customVibe?.trim())) &&
        localData.platform &&
        hasGeminiKey;

    // Keyboard shortcut: Cmd/Ctrl+Enter to generate
    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                if (canGenerate && !isGenerating) {
                    const now = Date.now();
                    if (now - lastGenerateTime >= COOLDOWN_MS) {
                        setLastGenerateTime(now);
                        onGenerate();
                    }
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [canGenerate, isGenerating, onGenerate, lastGenerateTime, COOLDOWN_MS]);

    return (
        <Card className="glass-panel overflow-hidden rounded-2xl">
            <CardHeader className="bg-transparent border-b border-zinc-200/50 dark:border-white/10 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-zinc-900 rounded-lg flex items-center justify-center">
                        <Rocket className="h-4 w-4 text-white" />
                    </div>
                    <div>
                        <CardTitle className="text-lg font-semibold text-zinc-900 dark:text-white tracking-tight">
                            Your app details
                        </CardTitle>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            The basics we need to draft your PRD
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="p-4 sm:p-6 space-y-5">
                {/* App Name */}
                <div className="space-y-2">
                    <Label htmlFor="appName" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        App name
                    </Label>
                    <Input
                        id="appName"
                        placeholder="e.g., Momentum, Clarity, NoteFlow"
                        value={localData.appName}
                        onChange={(e) => handleLocalChange("appName", e.target.value)}
                        className="h-10 bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-lg focus:border-violet-400 dark:focus:border-violet-500 focus:ring-violet-400/20 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-sm dark:text-zinc-100"
                        disabled={isGenerating}
                    />
                </div>

                {/* Pitch */}
                <div className="space-y-2">
                    <Label htmlFor="pitch" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        One-liner
                    </Label>
                    <Textarea
                        id="pitch"
                        placeholder="A productivity app that helps remote teams stay focused and aligned..."
                        value={localData.pitch}
                        onChange={(e) => handleLocalChange("pitch", e.target.value)}
                        rows={2}
                        maxLength={500}
                        className="bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-lg focus:border-violet-400 dark:focus:border-violet-500 focus:ring-violet-400/20 resize-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-sm dark:text-zinc-100"
                        disabled={isGenerating}
                    />
                    <div className="flex justify-end">
                        <span className={cn(
                            "text-xs",
                            localData.pitch.length > 400 ? "text-amber-500" : "text-zinc-400"
                        )}>
                            {localData.pitch.length}/500
                        </span>
                    </div>
                </div>

                {/* Design Vibe */}
                <div className="space-y-3">
                    <Label htmlFor="vibe" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        Design vibe
                    </Label>
                    <Textarea
                        id="vibe"
                        placeholder="Clean and modern with subtle animations, dark mode preferred..."
                        value={localData.vibe === "custom" ? localData.customVibe : localData.vibe}
                        onChange={(e) => {
                            handleLocalChange("customVibe", e.target.value);
                            handleLocalChange("vibe", "custom");
                        }}
                        rows={2}
                        className="bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-lg focus:border-violet-400 dark:focus:border-violet-500 focus:ring-violet-400/20 resize-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-sm dark:text-zinc-100"
                        disabled={isGenerating}
                    />

                    {/* Vibe Preset Chips */}
                    <div className="flex flex-wrap gap-2">
                        {VIBE_PRESETS.map((preset) => (
                            <motion.button
                                key={preset.id}
                                type="button"
                                onClick={() => handleVibeChipClick(preset)}
                                disabled={isGenerating}
                                whileHover={!isGenerating ? { scale: 1.05, y: -2 } : {}}
                                whileTap={!isGenerating ? { scale: 0.95 } : {}}
                                transition={springs.soft}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-300",
                                    "border",
                                    "disabled:opacity-50 disabled:cursor-not-allowed",
                                    "flex items-center gap-1.5",
                                    isVibeActive(preset)
                                        ? "bg-violet-100 dark:bg-violet-900/50 border-violet-300 dark:border-violet-700 text-violet-700 dark:text-violet-300 shadow-md"
                                        : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-violet-300 dark:hover:border-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/30 hover:shadow-sm"
                                )}
                            >
                                <span>{preset.emoji}</span>
                                <span>{preset.label}</span>
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Tech Stack */}
                <div className="space-y-2">
                    <Label htmlFor="techStack" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        Tech stack <span className="text-zinc-400 font-normal">(optional)</span>
                    </Label>
                    <Textarea
                        id="techStack"
                        placeholder="Next.js, TypeScript, Tailwind CSS, PostgreSQL..."
                        value={localData.techStack}
                        onChange={(e) => handleLocalChange("techStack", e.target.value)}
                        rows={2}
                        className="bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-lg focus:border-violet-400 dark:focus:border-violet-500 focus:ring-violet-400/20 resize-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-sm dark:text-zinc-100"
                        disabled={isGenerating}
                    />
                </div>

                {/* Platform Selection */}
                <div className="space-y-2">
                    <Label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        Platform
                    </Label>
                    <Select
                        value={localData.platform || "web"}
                        onValueChange={(value) => handleLocalChange("platform", value)}
                        disabled={isGenerating}
                    >
                        <SelectTrigger className="h-10 bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-lg focus:border-violet-400 dark:focus:border-violet-500 focus:ring-violet-400/20 dark:text-zinc-100">
                            <SelectValue placeholder="Choose a platform" />
                        </SelectTrigger>
                        <SelectContent
                            position="popper"
                            side="bottom"
                            align="start"
                            sideOffset={4}
                            avoidCollisions={false}
                            className="rounded-xl border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-lg"
                        >
                            <SelectItem value="web" className="rounded-lg dark:focus:bg-zinc-800 dark:text-zinc-100">
                                <span className="flex items-center gap-2">
                                    <Monitor className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                                    Web Application
                                </span>
                            </SelectItem>
                            <SelectItem value="mobile" className="rounded-lg dark:focus:bg-zinc-800 dark:text-zinc-100">
                                <span className="flex items-center gap-2">
                                    <Smartphone className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                                    Mobile App
                                </span>
                            </SelectItem>
                            <SelectItem value="desktop" className="rounded-lg dark:focus:bg-zinc-800 dark:text-zinc-100">
                                <span className="flex items-center gap-2">
                                    <Laptop className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                                    Desktop App
                                </span>
                            </SelectItem>
                            <SelectItem value="cross-platform" className="rounded-lg dark:focus:bg-zinc-800 dark:text-zinc-100">
                                <span className="flex items-center gap-2">
                                    <Layers className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                                    Cross-Platform
                                </span>
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Constraints - Collapsible feel */}
                <div className="space-y-2">
                    <Label htmlFor="constraints" className="text-sm font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                        <Shield className="h-4 w-4 text-orange-500" />
                        Any constraints?
                        <span className="text-xs text-zinc-400 font-normal">(optional)</span>
                    </Label>
                    <Textarea
                        id="constraints"
                        placeholder="Must be accessible, support offline mode, no third-party analytics..."
                        value={localData.constraints}
                        onChange={(e) => handleLocalChange("constraints", e.target.value)}
                        rows={2}
                        className="bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-lg focus:border-violet-400 dark:focus:border-violet-500 focus:ring-violet-400/20 resize-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-sm dark:text-zinc-100"
                        disabled={isGenerating}
                    />
                </div>

                {/* AI Model Selector */}
                <div className="space-y-2">
                    <Label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                        <Cpu className="h-4 w-4 text-blue-500" />
                        AI Model
                    </Label>
                    <Select
                        value={localData.model || "gemini-2.5-flash"}
                        onValueChange={(value) => handleLocalChange("model", value)}
                        disabled={isGenerating}
                    >
                        <SelectTrigger className="h-10 bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-lg focus:border-violet-400 dark:focus:border-violet-500 focus:ring-violet-400/20 dark:text-zinc-100">
                            <SelectValue placeholder="Choose a model" />
                        </SelectTrigger>
                        <SelectContent
                            position="popper"
                            side="bottom"
                            align="start"
                            sideOffset={4}
                            avoidCollisions={false}
                            className="rounded-xl border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-lg"
                        >
                            <SelectItem value="gemini-2.5-flash" className="rounded-lg dark:focus:bg-zinc-800 dark:text-zinc-100">
                                <span className="flex items-center gap-2">
                                    <Zap className="h-4 w-4 text-violet-500" />
                                    Gemini 2.5 Flash
                                    <span className="text-xs text-zinc-400 dark:text-zinc-500">Recommended</span>
                                </span>
                            </SelectItem>
                            <SelectItem value="gemini-2.5-flash-lite" className="rounded-lg dark:focus:bg-zinc-800 dark:text-zinc-100">
                                <span className="flex items-center gap-2">
                                    <Gauge className="h-4 w-4 text-emerald-500" />
                                    Gemini 2.5 Lite
                                    <span className="text-xs text-zinc-400 dark:text-zinc-500">Faster</span>
                                </span>
                            </SelectItem>
                            <SelectItem value="gemini-3-flash" className="rounded-lg dark:focus:bg-zinc-800 dark:text-zinc-100">
                                <span className="flex items-center gap-2">
                                    <Brain className="h-4 w-4 text-fuchsia-500" />
                                    Gemini 3 Flash
                                    <span className="text-xs text-zinc-400 dark:text-zinc-500">Most capable</span>
                                </span>
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    {!hasGeminiKey && (
                        <p className="text-xs text-amber-600 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            Add your API key in Settings to continue
                        </p>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                    <Button
                        onClick={onReset}
                        disabled={isGenerating}
                        variant="outline"
                        className="rounded-lg border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100"
                        size="default"
                    >
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Reset
                    </Button>
                    <Button
                        onClick={handleGenerate}
                        disabled={!canGenerate || isGenerating}
                        className={cn(
                            "flex-1 bg-zinc-900 hover:bg-zinc-800",
                            "text-white font-medium h-10 rounded-lg",
                            "shadow-sm",
                            "disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                        )}
                        size="default"
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Building your PRD...
                            </>
                        ) : (
                            <>
                                <Sparkles className="mr-2 h-4 w-4" />
                                Draft PRD
                            </>
                        )}
                    </Button>
                </div>

                {/* Helper Text */}
                {!canGenerate && !isGenerating && (
                    <p className="text-xs text-center text-zinc-400">
                        Fill in the required fields and add your API key to get started
                    </p>
                )}
                {canGenerate && !isGenerating && (
                    <p className="text-xs text-center text-zinc-400">
                        Press{" "}
                        <kbd className="px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-700 rounded text-zinc-600 dark:text-zinc-300 font-mono text-[10px]">
                            Ctrl
                        </kbd>
                        +
                        <kbd className="px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-700 rounded text-zinc-600 dark:text-zinc-300 font-mono text-[10px]">
                            Enter
                        </kbd>{" "}
                        to generate
                    </p>
                )}
            </CardContent>
        </Card>
    );
});

InputPanel.displayName = "InputPanel";
