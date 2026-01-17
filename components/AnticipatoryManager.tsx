"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { WifiOff } from "lucide-react";
import { useNetworkAwareness } from "@/hooks/useNetworkAwareness";
import { useTimeAwareness } from "@/hooks/useTimeAwareness";
import { useBatteryAwareness, applyLowPowerMode } from "@/hooks/useBatteryAwareness";
import { useConnectionPrewarm } from "@/hooks/useConnectionPrewarm";
import { getStoredAPIKeyAsync } from "@/lib/ai-service";
import { useWizard } from "@/contexts/WizardContext";

export function AnticipatoryManager() {
    const [mounted, setMounted] = useState(false);
    const { formData, setFormData } = useWizard();

    // ALWAYS call hooks (Rules of Hooks - must be unconditional)
    const network = useNetworkAwareness();
    const time = useTimeAwareness();
    const battery = useBatteryAwareness();
    const prewarm = useConnectionPrewarm();

    // Defer initialization to avoid blocking initial render
    useEffect(() => {
        const timer = setTimeout(() => setMounted(true), 1500);
        return () => clearTimeout(timer);
    }, []);

    // Apply performance modes (low battery or slow network)
    useEffect(() => {
        if (!mounted) return;

        const isLowPerformance = battery.isLowPower || network.mode === "slow";

        if (isLowPerformance) {
            document.body.classList.add("performance-mode");
        } else {
            document.body.classList.remove("performance-mode");
        }

        applyLowPowerMode(battery.isLowPower);
    }, [battery.isLowPower, network.mode, mounted]);

    // Adaptive Model Selection: Switch to lighter model on slow networks (only after mounted)
    useEffect(() => {
        if (!mounted) return;
        if (network.mode === "slow" && formData.model === "gemini-2.5-flash") {
            setFormData(prev => ({ ...prev, model: "gemini-2.5-flash-lite" }));
            toast.info("Switched to Lite model due to slow network", {
                icon: <WifiOff className="h-4 w-4 text-amber-500" />
            });
        }
    }, [network.mode, formData.model, setFormData, mounted]);

    // Pre-warm connection when user starts typing (only after mounted)
    useEffect(() => {
        // Guard clause: Don't read localStorage if not needed or already ready or not mounted
        if (!mounted || prewarm.isReady || formData.appName.length < 3) return;

        // Debounce slightly to avoid slamming IO on fast typing
        const timer = setTimeout(async () => {
            const apiKey = await getStoredAPIKeyAsync(formData.model);
            if (apiKey) {
                prewarm.prewarm(apiKey, formData.model);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [formData.appName, formData.model, prewarm, prewarm.isReady, mounted]);

    return null; // This component is logic-only
}
