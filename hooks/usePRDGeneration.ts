"use client";

import { useState, useCallback, useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { type AIModel, getStoredAPIKeyAsync, buildPRDSystemPrompt, buildPRDUserMessage } from "@/lib/ai-service";
import { generateSkeletonPRD } from "@/lib/skeletonGenerator";
import { useStreamingGeneration } from "@/hooks/useStreamingGeneration";
import { validateInputForm, getFirstError } from "@/lib/validations";
import { useHaptics } from "@/hooks/useHaptics";
import type { GenerationInput } from "@/contexts/WizardContext";

interface UsePRDGenerationProps {
    formData: GenerationInput;
    setStep: (step: 1 | 2 | 3) => void;
}

export function usePRDGeneration({ formData, setStep }: UsePRDGenerationProps) {
    const [editablePRD, setEditablePRD] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const haptics = useHaptics();

    // Streaming Hook
    const streamingGen = useStreamingGeneration({
        onChunk: (chunk) => {
            setEditablePRD((prev) => {
                if (prev.includes("AI is crafting")) return chunk;
                return prev + chunk;
            });
        },
        onError: (err) => {
            toast.error(`Generation failed: ${err}`);
            setIsGenerating(false);
            if (editablePRD.includes("AI is crafting")) {
                setEditablePRD("");
                setStep(1);
            }
        },
        onComplete: () => {
            setIsGenerating(false);
            toast.success("PRD generated successfully!");
            haptics.success();
        }
    });

    const handleGeneratePRD = useCallback(async (overrideData?: Partial<GenerationInput>) => {
        // Use override data if provided (from getLocalData), otherwise use context formData
        const data = overrideData ? { ...formData, ...overrideData } : formData;
        
        // Extract vibe text - handle both preset and custom vibes
        const vibeText = (data.vibe === "custom" 
            ? data.customVibe?.trim() 
            : data.vibe?.trim()) || "";

        // Early check for required vibe
        if (!vibeText) {
            toast.error("Pick or describe a design style");
            return;
        }

        // Validate all form data
        const validation = validateInputForm({ 
            ...data, 
            vibe: vibeText // Override with resolved vibeText
        });
        if (!validation.success) {
            toast.error(getFirstError(validation) || "Fill in all required fields");
            return;
        }

        const apiKey = await getStoredAPIKeyAsync(data.model);
        if (!apiKey) {
            toast.error("Add your API key in Settings");
            return;
        }

        setIsGenerating(true);

        // Optimistic UI: Generate Skeleton immediately
        const skeleton = generateSkeletonPRD({
            appName: data.appName,
            pitch: data.pitch,
            vibe: vibeText,
            techStack: data.techStack || "Modern Technologies",
            targetAudience: data.targetAudience,
            platform: data.platform,
            model: data.model,
            constraints: data.constraints,
        });

        setEditablePRD(skeleton);
        setStep(2);

        const userMessage = buildPRDUserMessage({
            appName: data.appName,
            pitch: data.pitch,
            vibe: vibeText,
            techStack: data.techStack,
            constraints: data.constraints,
            device: data.platform
        });

        try {
            const systemPrompt = buildPRDSystemPrompt({
                techStack: data.techStack || "Modern Technologies",
                device: data.platform || "web",
                vibe: vibeText 
            });

            await streamingGen.stream(
                systemPrompt,
                userMessage,
                data.model,
                apiKey
            );
        } catch (error) {
            console.error("Streaming error:", error);
            setIsGenerating(false); // Ensure state is reset on immediate error
        }
    }, [formData, setStep, streamingGen, haptics]);

    return {
        editablePRD,
        setEditablePRD,
        isGeneratingPRD: isGenerating,
        handleGeneratePRD,
        progress: streamingGen.progress, // Expose progress
    };
}
