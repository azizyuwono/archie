"use client";

import React, { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react";
import type { AIModel, GenerationOutput } from "@/lib/ai-service";
import type { HistoryItem } from "@/hooks/useHistory";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// TYPES
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type WizardStep = 1 | 2 | 3;

export interface FormData {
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

export interface WizardState {
    step: WizardStep;
    formData: FormData;
    editablePRD: string;
    outputs: GenerationOutput;
    isGenerating: boolean;
    hasApiKey: boolean;
    zenMode: boolean;
}

export interface WizardActions {
    // Navigation
    goToStep: (step: WizardStep) => void;
    goBack: () => void;

    // Form
    updateForm: (field: keyof FormData, value: string) => void;
    setFormData: (data: FormData) => void;
    resetForm: () => void;

    // PRD
    setEditablePRD: (prd: string) => void;

    // Outputs
    setOutputs: (outputs: GenerationOutput) => void;

    // Status
    setIsGenerating: (value: boolean) => void;
    setHasApiKey: (value: boolean) => void;
    setZenMode: (value: boolean) => void;

    // History
    loadFromHistory: (item: HistoryItem) => void;
}

interface WizardContextValue {
    state: WizardState;
    actions: WizardActions;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// DEFAULT VALUES
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const DEFAULT_FORM_DATA: FormData = {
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
};

const DEFAULT_OUTPUTS: GenerationOutput = {
    prd: "",
    masterPrompt: "",
    cursorRules: "",
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CONTEXT
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const WizardContext = createContext<WizardContextValue | null>(null);

export function useWizard(): WizardContextValue {
    const context = useContext(WizardContext);
    if (!context) {
        throw new Error("useWizard must be used within a WizardProvider");
    }
    return context;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// PROVIDER
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

interface WizardProviderProps {
    children: ReactNode;
    initialFormData?: Partial<FormData>;
}

export function WizardProvider({ children, initialFormData }: WizardProviderProps) {
    // State
    const [step, setStep] = useState<WizardStep>(1);
    const [formData, setFormDataState] = useState<FormData>({
        ...DEFAULT_FORM_DATA,
        ...initialFormData,
    });
    const [editablePRD, setEditablePRDState] = useState("");
    const [outputs, setOutputsState] = useState<GenerationOutput>(DEFAULT_OUTPUTS);
    const [isGenerating, setIsGeneratingState] = useState(false);
    const [hasApiKey, setHasApiKeyState] = useState(false);
    const [zenMode, setZenModeState] = useState(false);

    // Actions
    const goToStep = useCallback((newStep: WizardStep) => {
        setStep(newStep);
    }, []);

    const goBack = useCallback(() => {
        setStep((prev) => (prev > 1 ? (prev - 1) as WizardStep : prev));
    }, []);

    const updateForm = useCallback((field: keyof FormData, value: string) => {
        setFormDataState((prev) => ({ ...prev, [field]: value }));
    }, []);

    const setFormData = useCallback((data: FormData) => {
        setFormDataState(data);
    }, []);

    const resetForm = useCallback(() => {
        setFormDataState(DEFAULT_FORM_DATA);
        setEditablePRDState("");
        setOutputsState(DEFAULT_OUTPUTS);
        setStep(1);
    }, []);

    const setEditablePRD = useCallback((prd: string) => {
        setEditablePRDState(prd);
    }, []);

    const setOutputs = useCallback((newOutputs: GenerationOutput) => {
        setOutputsState(newOutputs);
    }, []);

    const setIsGenerating = useCallback((value: boolean) => {
        setIsGeneratingState(value);
    }, []);

    const setHasApiKey = useCallback((value: boolean) => {
        setHasApiKeyState(value);
    }, []);

    const setZenMode = useCallback((value: boolean) => {
        setZenModeState(value);
    }, []);

    const loadFromHistory = useCallback((item: HistoryItem) => {
        setFormDataState({
            appName: item.inputs.appName,
            pitch: item.inputs.pitch,
            vibe: "custom",
            customVibe: item.inputs.vibe || item.inputs.customVibe,
            techStack: item.inputs.techStack,
            targetAudience: item.inputs.targetAudience || "",
            constraints: item.inputs.constraints,
            platform: item.inputs.platform || "web",
            model: (item.inputs.model as AIModel) || "gemini-2.5-flash",
            theme: "modern",
        });
        setOutputsState(item.outputs);
        setEditablePRDState(item.outputs.prd);
        setStep(3);
    }, []);

    // Memoized context value
    const state: WizardState = useMemo(() => ({
        step,
        formData,
        editablePRD,
        outputs,
        isGenerating,
        hasApiKey,
        zenMode,
    }), [step, formData, editablePRD, outputs, isGenerating, hasApiKey, zenMode]);

    const actions: WizardActions = useMemo(() => ({
        goToStep,
        goBack,
        updateForm,
        setFormData,
        resetForm,
        setEditablePRD,
        setOutputs,
        setIsGenerating,
        setHasApiKey,
        setZenMode,
        loadFromHistory,
    }), [
        goToStep,
        goBack,
        updateForm,
        setFormData,
        resetForm,
        setEditablePRD,
        setOutputs,
        setIsGenerating,
        setHasApiKey,
        setZenMode,
        loadFromHistory,
    ]);

    const value = useMemo(() => ({ state, actions }), [state, actions]);

    return (
        <WizardContext.Provider value={value}>
            {children}
        </WizardContext.Provider>
    );
}
