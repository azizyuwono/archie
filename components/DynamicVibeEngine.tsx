"use client";

import * as React from "react";

import { useWizard } from "@/contexts/WizardContext";

// High-performance theme engine using CSS Variables
// Injects vibe-specific design tokens into :root without re-rendering children

const VIBE_THEMES: Record<string, any> = {
    modern: {
        '--aurora-1': '263 70% 58%',
        '--aurora-2': '292 84% 61%',
        '--aurora-3': '199 89% 48%',
        '--radius': '0.75rem',
        '--font-inter': 'Inter, sans-serif'
    },
    retro: {
        '--aurora-1': '30 80% 50%', // Orange
        '--aurora-2': '0 70% 50%',  // Red
        '--aurora-3': '200 50% 30%', // Deep blue
        '--radius': '0px',           // Hard corners
        '--font-inter': '"Press Start 2P", cursive'
    },
    playful: {
        '--aurora-1': '45 100% 50%', // Yellow
        '--aurora-2': '330 100% 60%', // Pink
        '--aurora-3': '180 100% 40%', // Teal
        '--radius': '1.5rem',         // Super rounded
        '--font-inter': 'Quicksand, sans-serif'
    },
    minimal: {
        '--aurora-1': '240 5% 60%',
        '--aurora-2': '240 5% 40%',
        '--aurora-3': '240 5% 20%',
        '--radius': '0.25rem',
        '--font-inter': 'Geist, sans-serif'
    }
};

export const DynamicVibeEngine = React.memo(() => {
    const { formData } = useWizard();
    const vibe = formData.vibe || 'modern';

    React.useEffect(() => {
        const root = document.documentElement;
        const theme = VIBE_THEMES[vibe] || VIBE_THEMES.modern;

        Object.entries(theme).forEach(([key, value]) => {
            root.style.setProperty(key, value as string);
        });

        // Apply theme-specific body classes
        document.body.setAttribute('data-vibe', vibe);

        return () => {
            // Clean up could go here, but usually root styles persist
        };
    }, [vibe]);

    return null;
});

DynamicVibeEngine.displayName = "DynamicVibeEngine";
