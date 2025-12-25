"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { motion } from "framer-motion";

export type WizardStep = 1 | 2 | 3;

interface StepIndicatorProps {
    currentStep: WizardStep;
    className?: string;
}

const steps = [
    { step: 1 as WizardStep, label: "Define" },
    { step: 2 as WizardStep, label: "Refine" },
    { step: 3 as WizardStep, label: "Build" },
];

export const StepIndicator = memo(function StepIndicator({ currentStep, className }: StepIndicatorProps) {
    return (
        <div className={cn("w-full flex justify-center", className)}>
            {/* Main Pill Container with Entry Animation */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="relative inline-flex items-center bg-zinc-100 dark:bg-zinc-800 p-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 shadow-inner"
            >
                {steps.map((step) => {
                    const isCompleted = currentStep > step.step;
                    const isActive = currentStep === step.step;

                    return (
                        <div
                            key={step.step}
                            className={cn(
                                "relative flex items-center gap-2.5 px-5 py-2 rounded-full transition-all duration-300 cursor-default select-none z-10",
                                isActive
                                    ? "text-zinc-900 dark:text-white"
                                    : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300"
                            )}
                        >
                            {/* Animated Background for Active State */}
                            {isActive && (
                                <motion.div
                                    layoutId="activeStep"
                                    className="absolute inset-0 bg-white dark:bg-zinc-700 rounded-full shadow-sm"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                    style={{ zIndex: -1 }}
                                />
                            )}

                            {/* Number Circle */}
                            <motion.div
                                animate={{
                                    backgroundColor: isActive
                                        ? "#7c3aed" // violet-600
                                        : isCompleted
                                            ? "#52525b" // zinc-600
                                            : "#e4e4e7", // zinc-200
                                    color: isActive || isCompleted ? "#ffffff" : "#a1a1aa",
                                }}
                                className={cn(
                                    "w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold",
                                    isActive && "shadow-lg shadow-violet-500/30",
                                    !isActive && !isCompleted && "dark:bg-zinc-700 dark:text-zinc-500"
                                )}
                            >
                                {isCompleted ? (
                                    <Check className="h-3.5 w-3.5" />
                                ) : (
                                    step.step
                                )}
                            </motion.div>

                            {/* Label */}
                            <span
                                className={cn(
                                    "text-sm font-medium tracking-tight transition-all duration-200",
                                    isActive ? "font-semibold" : "opacity-80"
                                )}
                            >
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </motion.div>
        </div>
    );
});
