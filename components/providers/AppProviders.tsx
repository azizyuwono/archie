"use client";

import React, { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { WizardProvider } from "@/contexts/WizardContext";
import { GenerationProvider } from "@/contexts/GenerationContext";
import { AnticipatoryManager } from "@/components/AnticipatoryManager";
import { DynamicVibeEngine } from "../DynamicVibeEngine";
import { useHistory } from "@/hooks/useHistory";

function ProvidersInner({ children }: { children: ReactNode }) {
    const { addToHistory } = useHistory();

    return (
        <GenerationProvider addToHistory={addToHistory}>
            <AnticipatoryManager />
            <DynamicVibeEngine />
            {children}
        </GenerationProvider>
    );
}

export function AppProviders({ children }: { children: ReactNode }) {
    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <WizardProvider>
                <ProvidersInner>
                    {children}
                </ProvidersInner>
            </WizardProvider>
        </ThemeProvider>
    );
}
