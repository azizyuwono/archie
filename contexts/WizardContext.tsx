"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { type AIModel } from "@/lib/ai-service";
import { APP_CONFIG } from "@/lib/config";
import { toast } from "@/components/ui/sonner";
import { useHistory } from "@/hooks/useHistory";

export type WizardStep = 1 | 2 | 3;

export interface GenerationInput {
    appName: string;
    pitch: string;
    vibe: string;
    customVibe: string;
    techStack: string;
    targetAudience: string;
    platform: string;
    model: AIModel;
    constraints: string;
    theme: string;
}

interface WizardContextType {
    // Step State
    currentStep: WizardStep;
    setStep: (step: WizardStep) => void;
    goToNextStep: () => void;
    goToPrevStep: () => void;

    // Form State
    formData: GenerationInput;
    setFormData: React.Dispatch<React.SetStateAction<GenerationInput>>;
    handleChange: (field: string, value: string) => void;
    resetForm: () => void;

    // Helpers
    canGenerate: boolean;
    hasGeminiKey: boolean;
    setHasGeminiKey: (has: boolean) => void;
}

const WizardContext = createContext<WizardContextType | undefined>(undefined);

export function WizardProvider({ children }: { children: ReactNode }) {
    // 1. Wizard Step State
    const [currentStep, setCurrentStep] = useState<WizardStep>(1);

    // 2. Form Data State
    const [formData, setFormData] = useState<GenerationInput>({
        appName: "",
        pitch: "",
        vibe: "",
        customVibe: "",
        techStack: "",
        targetAudience: "",
        platform: "web",
        model: "gemini-2.5-flash",
        constraints: "",
        theme: "modern",
    });

    const [hasGeminiKey, setHasGeminiKey] = useState(false);
    const { history } = useHistory();

    const handleChange = useCallback((field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    }, []);

    const resetForm = useCallback(() => {
        const defaultForm = {
            appName: "",
            pitch: "",
            vibe: "",
            customVibe: "",
            techStack: "",
            targetAudience: "",
            platform: "web",
            model: formData.model, // Preserve model selection
            constraints: "",
            theme: "modern",
        };
        setFormData(defaultForm);
        setCurrentStep(1);
        toast.success("Form reset!");
    }, [formData.model]);

    const goToNextStep = useCallback(() => {
        setCurrentStep((prev) => Math.min(prev + 1, 3) as WizardStep);
    }, []);

    const goToPrevStep = useCallback(() => {
        setCurrentStep((prev) => Math.max(prev - 1, 1) as WizardStep);
    }, []);


    const canGenerate = !!(
        formData.appName.trim() &&
        formData.pitch.trim() &&
        (formData.vibe || formData.customVibe) &&
        formData.platform &&
        hasGeminiKey
    );

    // Memoize context value to prevent unnecessary re-renders
    const contextValue = React.useMemo(() => ({
        currentStep,
        setStep: setCurrentStep,
        goToNextStep,
        goToPrevStep,
        formData,
        setFormData,
        handleChange,
        resetForm,
        canGenerate,
        hasGeminiKey,
        setHasGeminiKey
    }), [
        currentStep,
        goToNextStep,
        goToPrevStep,
        formData,
        handleChange,
        resetForm,
        canGenerate,
        hasGeminiKey,
        setHasGeminiKey
    ]);

    return (
        <WizardContext.Provider value={contextValue}>
            {children}
        </WizardContext.Provider>
    );

}

export function useWizard() {
    const context = useContext(WizardContext);
    if (context === undefined) {
        throw new Error("useWizard must be used within a WizardProvider");
    }
    return context;
}
