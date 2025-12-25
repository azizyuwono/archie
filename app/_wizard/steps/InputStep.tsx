"use client";

import { InputPanel } from "@/components/InputPanel";
import { useWizard } from "../WizardProvider";

/**
 * Step 1: Input Form
 * User defines app name, pitch, vibe, and configuration
 */
export function InputStep({
    onGenerate,
    isGenerating,
}: {
    onGenerate: () => void;
    isGenerating: boolean;
}) {
    const { state, actions } = useWizard();

    const handleChange = (field: string, value: string) => {
        actions.updateForm(field as keyof typeof state.formData, value);
    };

    const handleReset = () => {
        actions.resetForm();
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 w-full">
                {/* Left: Form - Takes 3 columns */}
                <div className="lg:col-span-3">
                    <InputPanel
                        formData={state.formData}
                        onChange={handleChange}
                        onGenerate={onGenerate}
                        onReset={handleReset}
                        isGenerating={isGenerating}
                        hasGeminiKey={state.hasApiKey}
                    />
                </div>
                {/* Right: Info Card - Takes 2 columns */}
                <div className="hidden lg:flex lg:col-span-2 items-start pt-4">
                    <div className="w-full p-8 info-panel rounded-3xl">
                        <div className="text-5xl mb-6">💡</div>
                        <h3 className="text-2xl font-bold text-violet-600 mb-3">Define Your Idea</h3>
                        <p className="text-zinc-600 mb-6 leading-relaxed">
                            Fill in your app details on the left. The more specific you are, the better your PRD will be.
                        </p>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-sm text-violet-700">
                                <div className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center text-xs font-bold">1</div>
                                <span>Enter app name and pitch</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-violet-700">
                                <div className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center text-xs font-bold">2</div>
                                <span>Choose your design vibe</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-violet-700">
                                <div className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center text-xs font-bold">3</div>
                                <span>Click &quot;Draft PRD&quot; to generate</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
