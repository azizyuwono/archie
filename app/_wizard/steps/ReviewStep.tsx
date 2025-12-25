"use client";

import { PRDReviewPanel } from "@/components/PRDReviewPanel";
import { useWizard } from "../WizardProvider";

/**
 * Step 2: PRD Review
 * User reviews and edits the generated PRD before final asset generation
 */
export function ReviewStep({
    onGenerateAssets,
    onBack,
    onPrefetch,
    isGenerating,
}: {
    onGenerateAssets: () => void;
    onBack: () => void;
    onPrefetch: () => void;
    isGenerating: boolean;
}) {
    const { state, actions } = useWizard();

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="max-w-5xl mx-auto">
                <PRDReviewPanel
                    prdContent={state.editablePRD}
                    onPRDChange={actions.setEditablePRD}
                    onGenerateAssets={onGenerateAssets}
                    onBack={onBack}
                    isGenerating={isGenerating}
                    onPrefetch={onPrefetch}
                />
            </div>
        </div>
    );
}
