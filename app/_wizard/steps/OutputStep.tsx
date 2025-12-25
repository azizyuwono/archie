"use client";

import { OutputPanel } from "@/components/OutputPanel";
import { Button } from "@/components/ui/button";
import { FileEdit, RotateCcw } from "lucide-react";
import { useWizard } from "../WizardProvider";

/**
 * Step 3: Final Output
 * Display generated PRD, Master Prompt, and Cursor Rules
 */
export function OutputStep({
    onBack,
    onStartOver,
    isGenerating,
}: {
    onBack: () => void;
    onStartOver: () => void;
    isGenerating: boolean;
}) {
    const { state } = useWizard();

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
            <OutputPanel
                outputs={state.outputs}
                isGenerating={isGenerating}
                appName={state.formData.appName}
            />
            <div className="flex justify-center gap-4">
                <Button
                    onClick={onBack}
                    variant="outline"
                    className="rounded-xl border-purple-200 hover:bg-purple-50"
                >
                    <FileEdit className="h-4 w-4 mr-2" />
                    Edit &amp; Regenerate
                </Button>
                <Button
                    onClick={onStartOver}
                    variant="outline"
                    className="rounded-xl border-gray-200 hover:bg-gray-50"
                >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Start New Project
                </Button>
            </div>
        </div>
    );
}
