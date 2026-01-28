"use client";

import { useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import { getStoredAPIKeyAsync, generateCodeAssets, type GenerationOutput } from "@/lib/ai-service";
import { usePrefetchCache } from "@/hooks/usePrefetchCache";
import { useProgressEstimation } from "@/hooks/useProgressEstimation";
import { useHaptics } from "@/hooks/useHaptics";
import { fireConfetti } from "@/components/ConfettiExplosion";
import type { GenerationInput } from "@/contexts/WizardContext";
import type { HistoryItem } from "@/hooks/useHistory";

interface UseAssetGenerationProps {
    formData: GenerationInput;
    editablePRD: string;
    setStep: (step: 1 | 2 | 3) => void;
    addToHistory: (inputs: HistoryItem["inputs"], outputs: HistoryItem["outputs"]) => string;
}

export function useAssetGeneration({ formData, editablePRD, setStep, addToHistory }: UseAssetGenerationProps) {
    const [outputs, setOutputs] = useState<GenerationOutput>({
        prd: "",
        masterPrompt: "",
        cursorRules: "",
    });
    const [isGenerating, setIsGenerating] = useState(false);
    
    const prefetchCache = usePrefetchCache();
    const progressEstimation = useProgressEstimation(formData.model);
    const haptics = useHaptics();
    const abortControllerRef = useRef<AbortController | null>(null);

    const handleGenerateCodeAssets = useCallback(async () => {
        if (!editablePRD.trim()) {
            toast.error("Generate a PRD first");
            return;
        }

        const apiKey = await getStoredAPIKeyAsync(formData.model);
        if (!apiKey) {
            toast.error("Add your API key in Settings");
            return;
        }

        // CHECK CACHE FIRST
        const { getCachedAssets, setCachedAssets } = await import('@/lib/cache-service');
        const cached = getCachedAssets(editablePRD);
        
        if (cached) {
            // INSTANT RESULT FROM CACHE!
            toast.success('✅ Loaded from cache (instant!)', {
                description: 'Using previously generated assets',
                duration: 3000
            });
            
            setOutputs({
                prd: editablePRD,
                masterPrompt: cached.masterPrompt,
                cursorRules: cached.cursorRules,
            });
            
            haptics.success();
            setStep(3);
            return;
        }

        // Not in cache, generate fresh
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

        setIsGenerating(true);
        progressEstimation.start();
        
        // Show generating toast
        toast.info('🎨 Generating coding assets...', {
            duration: Infinity,
            id: 'asset-gen'
        });
        
        const vibeText = (formData.vibe === "custom" ? formData.customVibe : formData.vibe) || "";

        try {
            // Include PRD content in outputs immediately before generation
            setOutputs(prev => ({ ...prev, prd: editablePRD }));

            const result = await prefetchCache.prefetch(
                editablePRD,
                vibeText,
                formData.platform,
                async () => {
                    const res = await generateCodeAssets(
                        editablePRD,
                        vibeText,
                        formData.platform,
                        formData.model,
                        apiKey
                    );
                    return { ...res, prd: editablePRD };
                }
            );

            if (!result) throw new Error("Failed to generate assets");

            setOutputs({
                prd: editablePRD,
                masterPrompt: result.masterPrompt,
                cursorRules: result.cursorRules,
            });
            
            // CACHE THE RESULT
            setCachedAssets(editablePRD, {
                masterPrompt: result.masterPrompt,
                cursorRules: result.cursorRules
            });

            addToHistory(
                {
                    appName: formData.appName,
                    pitch: formData.pitch,
                    vibe: vibeText,
                    customVibe: formData.customVibe || "",
                    techStack: formData.techStack || "",
                    constraints: formData.constraints || "",
                    targetAudience: formData.targetAudience || "",
                    platform: formData.platform || "web",
                    model: formData.model,
                },
                {
                    prd: editablePRD,
                    masterPrompt: result.masterPrompt,
                    cursorRules: result.cursorRules,
                }
            );

            setStep(3);

            // Success toast
            toast.success('✅ Assets generated successfully!', {
                description: 'Master prompt and cursor rules are ready',
                duration: 3000,
                id: 'asset-gen' // Replace the loading toast
            });

            if (prefetchCache.has(editablePRD, vibeText, formData.platform)) {
                // Optionally add a specific message for prefetched assets if desired,
                // but the main success toast already covers it.
            } else {
                // This else branch is now redundant if the above toast is the primary success message.
                // Keeping it empty or removing it depends on desired behavior.
            }

            fireConfetti();
            haptics.success();
        } catch (error: unknown) {
            const err = error as Error;
            progressEstimation.cancel();
            if (err.name !== "AbortError") {
                toast.error('❌ Failed to generate assets', {
                    description: err.message || 'Please try again',
                    duration: 5000,
                    id: 'asset-gen' // Replace the loading toast
                });
                haptics.error();
            }
        } finally {
            progressEstimation.complete();
            setIsGenerating(false);
        }
    }, [editablePRD, formData, addToHistory, setStep, prefetchCache, haptics, progressEstimation]);

    const handlePrefetch = useCallback(async () => {
        const apiKey = await getStoredAPIKeyAsync(formData.model);
        if (!apiKey || !editablePRD.trim()) return;

        const vibeText = (formData.vibe === "custom" ? formData.customVibe : formData.vibe) || "";

        prefetchCache.prefetch(
            editablePRD,
            vibeText,
            formData.platform,
            async () => {
                const res = await generateCodeAssets(
                    editablePRD,
                    vibeText,
                    formData.platform,
                    formData.model,
                    apiKey
                );
                return { ...res, prd: editablePRD };
            }
        ).catch(err => {
            if (process.env.NODE_ENV === 'development') {
                console.log("Prefetch error (background):", err);
            }
        });
    }, [editablePRD, formData, prefetchCache]);

    return {
        outputs,
        setOutputs,
        isGeneratingAssets: isGenerating,
        handleGenerateCodeAssets,
        handlePrefetch,
        progress: progressEstimation.progress,
        timeRemaining: progressEstimation.formatTimeRemaining(),
    };
}
