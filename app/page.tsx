"use client";

import { useCallback, useRef } from "react";
import { InputPanel, type InputPanelRef } from "@/components/InputPanel";
import { OutputPanel } from "@/components/OutputPanel";
import { SettingsDialog } from "@/components/SettingsDialog";
import { ThemeToggle } from "@/components/ThemeToggle";
import { HistorySidebar } from "@/components/HistorySidebar";
import { StepIndicator } from "@/components/StepIndicator";
import { PRDReviewPanel } from "@/components/PRDReviewPanel";
import { AuroraBackground } from "@/components/AuroraBackground";

import { useHistory, type HistoryItem } from "@/hooks/useHistory";
import { useConnectionPrewarm } from "@/hooks/useConnectionPrewarm";
import { toast } from "@/components/ui/sonner";
import { Wand2, Zap, FileEdit, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type AIModel } from "@/lib/ai-service";

import { useWizard } from "@/contexts/WizardContext";
import { useGeneration } from "@/contexts/GenerationContext";
import { motion, AnimatePresence } from "framer-motion";


export default function Home() {
    // Context Consumers
    const { setFormData, setStep, resetForm, currentStep, formData, hasGeminiKey, handleChange, setHasGeminiKey } = useWizard();
    const generation = useGeneration();

    // History Management
    const { history, deleteFromHistory, clearHistory } = useHistory();
    const prewarm = useConnectionPrewarm(); // Access status for UI

    // Ref to InputPanel for flushing debounce before generation
    const inputPanelRef = useRef<InputPanelRef>(null);

    // Handlers
    const handleSelectHistoryItem = useCallback((item: HistoryItem) => {
        setFormData({
            appName: item.inputs.appName,
            pitch: item.inputs.pitch,
            vibe: "custom", // Force custom since we lose the exact preset ref in history
            customVibe: item.inputs.vibe || item.inputs.customVibe,
            techStack: item.inputs.techStack,
            targetAudience: item.inputs.targetAudience || "",
            constraints: item.inputs.constraints,
            platform: item.inputs.platform || "web",
            model: (item.inputs.model as AIModel) || "gemini-2.5-flash",
            theme: "modern",
        });
        generation.setOutputs(item.outputs);
        generation.setEditablePRD(item.outputs.prd);
        setStep(3); // Go directly to final output
        toast.success(`Loaded "${item.inputs.appName}" from history`);
    }, [setFormData, setStep, generation]);

    const handleDeleteHistoryItem = (id: string) => {
        deleteFromHistory(id);
        toast.success("Removed from history");
    };

    const handleClearHistory = () => {
        clearHistory();
        toast.success("History cleared");
    };

    const handleBackToInput = () => setStep(1);
    const handleStartOver = resetForm;

    // Wrapper to get fresh data and pass directly to generation
    const handleGenerateWithFlush = useCallback(async () => {
        // Get fresh data directly from InputPanel (bypasses debounce/closure issues)
        const freshData = inputPanelRef.current?.getLocalData();
        // Call generation with fresh data
        await generation.handleGeneratePRD(freshData);
    }, [generation]);

    return (
        <div className="relative min-h-screen overflow-hidden bg-zinc-50/50 dark:bg-zinc-950/20 transition-colors duration-300">
            {/* 🌌 Deep Aurora Background Layer */}
            <AuroraBackground />


            {/* Content Container (Z-Index 10 ensures interaction) */}
            <div className="relative z-10 flex flex-col min-h-screen">
                <HistorySidebar
                    history={history}
                    onSelectItem={handleSelectHistoryItem}
                    onDeleteItem={handleDeleteHistoryItem}
                    onClearAll={handleClearHistory}
                />

                {/* Header with Entry Animation */}
                <motion.header
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
                    className="sticky top-0 z-30 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-zinc-100 dark:border-zinc-800 transition-colors duration-300"
                >
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <img
                                    src="/icon.png"
                                    alt="Archie"
                                    className="w-10 h-10 rounded-lg shadow-sm"
                                />
                                <div>
                                    <h1 className="text-lg font-bold tracking-tight text-gradient-aurora">
                                        Archie
                                    </h1>
                                    <p className="text-xs text-zinc-400 hidden sm:block">
                                        Ship faster with AI docs
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                {/* Connection Status */}
                                <div className={cn(
                                    "text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-all",
                                    prewarm.isReady
                                        ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800"
                                        : prewarm.isWarming
                                            ? "bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-800"
                                            : "bg-zinc-50 dark:bg-zinc-800 text-zinc-400 border border-zinc-100 dark:border-zinc-700"
                                )}>
                                    <Zap className={cn("h-3 w-3", prewarm.isReady && "fill-current", prewarm.isWarming && "animate-pulse")} />
                                    <span className="hidden sm:inline font-medium">{prewarm.isReady ? "Ready" : "Idle"}</span>
                                </div>

                                <ThemeToggle />

                                <SettingsDialog
                                    onKeysChange={setHasGeminiKey}
                                    selectedModel={formData.model}
                                />
                            </div>
                        </div>
                    </div>
                </motion.header>

                {/* Main Content */}
                <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
                    {/* Hero Section with Entry Animation */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 1, 0.5, 1] }}
                        className="text-center mb-6"
                    >
                        <motion.h2
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            className="text-2xl sm:text-3xl font-bold mb-2 text-gradient-aurora tracking-tight"
                        >
                            Write docs in minutes, not hours
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.4 }}
                            className="text-zinc-500 max-w-lg mx-auto text-sm sm:text-base"
                        >
                            Describe your app, we&apos;ll draft the PRD. You edit, we generate the code assets.
                        </motion.p>
                    </motion.div>

                    <div className="mb-8 sm:mb-12">
                        <StepIndicator currentStep={currentStep} />
                    </div>

                    {/* Wizard Steps */}
                    <div className="max-w-6xl mx-auto">
                        <AnimatePresence mode="wait">
                            {/* STEP 1: Input Form */}
                            {currentStep === 1 && (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 w-full">
                                        <div className="lg:col-span-7">
                                            <InputPanel
                                                ref={inputPanelRef}
                                                formData={formData}
                                                onChange={handleChange}
                                                onGenerate={handleGenerateWithFlush}
                                                onReset={resetForm}
                                                isGenerating={generation.isGenerating}
                                                hasGeminiKey={hasGeminiKey}
                                            />
                                        </div>
                                        {/* Decoration */}
                                        <div className="hidden lg:flex lg:col-span-5 items-start pt-2 animate-in fade-in slide-in-from-right-8 duration-700 delay-200 fill-mode-forwards">
                                            <div className="w-full p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors duration-200">
                                                <div className="flex items-center gap-2 mb-4">
                                                    <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                                                        <Wand2 className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
                                                    </div>
                                                    <span className="text-sm font-medium text-zinc-900 dark:text-white">Quick tips</span>
                                                </div>
                                                <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
                                                    <p>• Be specific about your target users — it helps the AI nail the features</p>
                                                    <p>• Pick a vibe that matches your brand, or describe your own</p>
                                                    <p>• Don&apos;t worry about perfect input — you can edit the PRD after</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* STEP 2: PRD Review */}
                            {currentStep === 2 && (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="max-w-5xl mx-auto">
                                        <PRDReviewPanel
                                            prdContent={generation.editablePRD}
                                            onPRDChange={generation.setEditablePRD}
                                            onGenerateAssets={generation.handleGenerateCodeAssets}
                                            onBack={handleBackToInput}
                                            isGenerating={generation.isGenerating}
                                            onPrefetch={generation.handlePrefetch}
                                        />
                                    </div>
                                </motion.div>
                            )}

                            {/* STEP 3: Final Output */}
                            {currentStep === 3 && (
                                <motion.div
                                    key="step3"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.3 }}
                                    className="space-y-8"
                                >
                                    <OutputPanel
                                        outputs={generation.outputs}
                                        isGenerating={generation.isGenerating}
                                        appName={formData.appName}
                                    />
                                    <div className="flex justify-center gap-3">
                                        <Button
                                            onClick={handleBackToInput}
                                            variant="outline"
                                            className="rounded-lg border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                                        >
                                            <FileEdit className="h-4 w-4 mr-2" />
                                            Make changes
                                        </Button>
                                        <Button
                                            onClick={handleStartOver}
                                            variant="ghost"
                                            className="rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                                        >
                                            <RotateCcw className="h-4 w-4 mr-2" />
                                            New project
                                        </Button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </main>

                {/* Footer */}
                <footer className="border-t border-zinc-100 dark:border-zinc-800 mt-16 transition-colors duration-300">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-5">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                            <p className="text-xs text-zinc-400">
                                Made for builders who move fast
                            </p>
                            <div className="flex items-center gap-2">
                                <span className="text-xs px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 rounded-md">
                                    v3.0
                                </span>
                            </div>
                        </div>
                    </div>
                </footer>
            </div >
        </div >
    );
}
