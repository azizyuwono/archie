"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useWizard } from "@/contexts/WizardContext";
import { Palette, Type, Layout, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function MoodBoard() {
    const { formData } = useWizard();
    const vibe = formData.vibe || "modern";

    // Vibe-specific visual tokens
    const allTokens: Record<string, { colors: string[], fonts: string[], style: string, description: string }> = {
        modern: {
            colors: ["#7c3aed", "#d946ef", "#0ea5e9"],
            fonts: ["Geist Sans", "Inter"],
            style: "Glassmorphism & Gradients",
            description: "Sleek, professional, and forward-looking with deep blur effects."
        },
        retro: {
            colors: ["#f97316", "#ef4444", "#3b82f6"],
            fonts: ["Press Start 2P", "VT323"],
            style: "8-bit Pixel Art",
            description: "Nostalgic, high-contrast, and playful with hard edges and pixel perfection."
        },
        playful: {
            colors: ["#eab308", "#ec4899", "#14b8a6"],
            fonts: ["Quicksand", "Nunito"],
            style: "Soft & Organic",
            description: "Friendly, rounded, and approachable with vibrant primary colors."
        },
        minimal: {
            colors: ["#71717a", "#3f3f46", "#18181b"],
            fonts: ["Inter", "System Sans"],
            style: "Swiss Typography",
            description: "Clean, focused, and purposeful with heavy emphasis on hierarchy."
        }
    };

    const tokens = allTokens[vibe] || allTokens.modern;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm border-zinc-200 dark:border-zinc-800">
                <CardContent className="p-6 space-y-6">
                    <div>
                        <div className="flex items-center gap-2 mb-4 text-zinc-900 dark:text-white">
                            <Palette className="h-4 w-4" />
                            <h3 className="text-sm font-semibold uppercase tracking-wider">Color Palette</h3>
                        </div>
                        <div className="flex gap-3">
                            {tokens.colors.map((color) => (
                                <div key={color} className="space-y-2 flex-1">
                                    <div
                                        className="h-16 w-full rounded-lg shadow-inner transition-transform hover:scale-105"
                                        style={{ backgroundColor: color }}
                                    />
                                    <code className="text-[10px] text-zinc-500 block text-center uppercase">{color}</code>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center gap-2 mb-4 text-zinc-900 dark:text-white">
                            <Type className="h-4 w-4" />
                            <h3 className="text-sm font-semibold uppercase tracking-wider">Typography</h3>
                        </div>
                        <div className="space-y-3">
                            {tokens.fonts.map((font, i) => (
                                <div key={font} className={cn(
                                    "p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-700",
                                    i === 0 ? "text-2xl font-bold" : "text-sm"
                                )}>
                                    {font}
                                </div>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm border-zinc-200 dark:border-zinc-800">
                <CardContent className="p-6 space-y-6">
                    <div>
                        <div className="flex items-center gap-2 mb-4 text-zinc-900 dark:text-white">
                            <Layout className="h-4 w-4" />
                            <h3 className="text-sm font-semibold uppercase tracking-wider">UI Direction</h3>
                        </div>
                        <div className="space-y-2">
                            <p className="text-sm font-medium text-zinc-900 dark:text-white">{tokens.style}</p>
                            <p className="text-xs text-zinc-500 leading-relaxed">{tokens.description}</p>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-center gap-2 mb-4 text-zinc-900 dark:text-white">
                            <Sparkles className="h-4 w-4" />
                            <h3 className="text-sm font-semibold uppercase tracking-wider">Inferred Tech Stack</h3>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {formData.techStack.split(",").map((tech) => (
                                <span
                                    key={tech}
                                    className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-md text-[10px] font-medium border border-zinc-200 dark:border-zinc-700"
                                >
                                    {tech.trim()}
                                </span>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
