"use client";

import React, { createContext, useContext, useEffect, useMemo, ReactNode } from "react";
import { APP_CONFIG } from "@/lib/config";
import type { GenerationOutput } from "@/lib/ai-service";
import { useWizard } from "./WizardContext";
import type { HistoryItem } from "@/hooks/useHistory";

// Hooks
import { usePRDGeneration } from "@/hooks/usePRDGeneration";
import { useAssetGeneration } from "@/hooks/useAssetGeneration";

interface GenerationContextType {
    // Output State
    editablePRD: string;
    setEditablePRD: React.Dispatch<React.SetStateAction<string>>;
    outputs: GenerationOutput;
    setOutputs: React.Dispatch<React.SetStateAction<GenerationOutput>>;

    // Status
    isGenerating: boolean;

    // Progress
    progress: number;
    timeRemaining: string;

    // Actions
    handleGeneratePRD: (overrideData?: Partial<import('./WizardContext').GenerationInput>) => Promise<void>;
    handleGenerateCodeAssets: () => Promise<void>;
    handlePrefetch: () => void;
}

const GenerationContext = createContext<GenerationContextType | undefined>(undefined);

export function GenerationProvider({
    children,
    addToHistory
}: {
    children: ReactNode;
    addToHistory: (inputs: HistoryItem["inputs"], outputs: HistoryItem["outputs"]) => string;
}) {
    const { formData, setStep } = useWizard();

    // 1. Hook Composition
    const prdLogic = usePRDGeneration({ formData, setStep });
    const assetLogic = useAssetGeneration({
        formData,
        editablePRD: prdLogic.editablePRD,
        setStep,
        addToHistory
    });

    // 2. State Persistence (formerly in Provider)
    // Load state on mount
    useEffect(() => {
        if (typeof window === "undefined") return;

        try {
            const savedState = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GENERATION_STATE);
            if (savedState) {
                const parsed = JSON.parse(savedState);
                if (parsed.editablePRD) prdLogic.setEditablePRD(parsed.editablePRD);
                if (parsed.outputs) assetLogic.setOutputs(parsed.outputs);
            }
        } catch (e) {
            console.error("Failed to load generation state:", e);
        }
    }, []);

    // Save state on change
    useEffect(() => {
        if (typeof window === "undefined") return;

        const timeout = setTimeout(() => {
            // Only save if we have meaningful content
            if (prdLogic.editablePRD || assetLogic.outputs.prd) {
                const state = {
                    editablePRD: prdLogic.editablePRD,
                    outputs: assetLogic.outputs
                };
                localStorage.setItem(APP_CONFIG.STORAGE_KEYS.GENERATION_STATE, JSON.stringify(state));
            }
        }, 1000); // Debounce save

        return () => clearTimeout(timeout);
    }, [prdLogic.editablePRD, assetLogic.outputs, assetLogic.outputs.prd]);

    // 3. Combined Context Value (Memoized to prevent infinite re-renders)
    const contextValue: GenerationContextType = useMemo(() => ({
        // PRD Logic
        editablePRD: prdLogic.editablePRD,
        setEditablePRD: prdLogic.setEditablePRD,
        handleGeneratePRD: prdLogic.handleGeneratePRD,

        // Asset Logic
        outputs: assetLogic.outputs,
        setOutputs: assetLogic.setOutputs,
        handleGenerateCodeAssets: assetLogic.handleGenerateCodeAssets,
        handlePrefetch: assetLogic.handlePrefetch,

        // Shared / Combined
        isGenerating: prdLogic.isGeneratingPRD || assetLogic.isGeneratingAssets,
        progress: prdLogic.isGeneratingPRD ? prdLogic.progress : assetLogic.progress,
        timeRemaining: prdLogic.isGeneratingPRD ? "Streaming..." : assetLogic.timeRemaining,
    }), [
        prdLogic.editablePRD,
        prdLogic.setEditablePRD,
        prdLogic.handleGeneratePRD,
        prdLogic.isGeneratingPRD,
        prdLogic.progress,
        assetLogic.outputs,
        assetLogic.setOutputs,
        assetLogic.handleGenerateCodeAssets,
        assetLogic.handlePrefetch,
        assetLogic.isGeneratingAssets,
        assetLogic.timeRemaining,
        assetLogic.progress // Added missing progress dep
    ]);

    return (
        <GenerationContext.Provider value={contextValue}>
            {children}
        </GenerationContext.Provider>
    );
}

export function useGeneration() {
    const context = useContext(GenerationContext);
    if (context === undefined) {
        throw new Error("useGeneration must be used within a GenerationProvider");
    }
    return context;
}
