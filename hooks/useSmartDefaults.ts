"use client";

import { useMemo } from "react";
import type { HistoryItem } from "@/hooks/useHistory";
import { inferVibeFromAppName, inferTechStackFromPitch, detectUserPlatformPreference } from "@/lib/vibeInference";

interface SmartDefaults {
  techStack: string | null;
  platform: string | null;
  vibe: string | null;
  model: string | null;
}

interface SmartDefaultsInput {
  appName?: string;
  pitch?: string;
  history: HistoryItem[];
}

/**
 * Hook to compute smart defaults based on:
 * 1. History patterns (most frequently used settings)
 * 2. App name sentiment (vibe inference)
 * 3. Pitch content analysis (tech stack inference)
 * 4. Device detection (platform preference)
 */
export function useSmartDefaults(input: SmartDefaultsInput): SmartDefaults {
  const { appName, pitch, history } = input;

  return useMemo(() => {
    const defaults: SmartDefaults = {
      techStack: null,
      platform: null,
      vibe: null,
      model: null,
    };

    // 1. History-based inference (most frequent)
    if (history.length > 0) {
      const techStackFreq = new Map<string, number>();
      const platformFreq = new Map<string, number>();
      const modelFreq = new Map<string, number>();

      history.forEach((item) => {
        const stack = item.inputs.techStack;
        if (stack) {
          techStackFreq.set(stack, (techStackFreq.get(stack) || 0) + 1);
        }

        const platform = item.inputs.platform;
        if (platform) {
          platformFreq.set(platform, (platformFreq.get(platform) || 0) + 1);
        }

        const model = item.inputs.model;
        if (model) {
          modelFreq.set(model, (modelFreq.get(model) || 0) + 1);
        }
      });

      // Get most frequent values
      const sortByFreq = <T>(map: Map<T, number>): T | null => {
        const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]);
        return sorted[0]?.[0] ?? null;
      };

      defaults.techStack = sortByFreq(techStackFreq);
      defaults.platform = sortByFreq(platformFreq);
      defaults.model = sortByFreq(modelFreq);
    }

    // 2. App name sentiment → Vibe
    if (appName && !defaults.vibe) {
      defaults.vibe = inferVibeFromAppName(appName);
    }

    // 3. Pitch content → Tech stack (if not from history)
    if (pitch && !defaults.techStack) {
      defaults.techStack = inferTechStackFromPitch(pitch);
    }

    // 4. Device detection → Platform (if not from history)
    if (!defaults.platform) {
      defaults.platform = detectUserPlatformPreference();
    }

    return defaults;
  }, [appName, pitch, history]);
}

/**
 * Get a confidence score for the smart defaults.
 * Higher = more confident in the suggestions.
 */
export function getDefaultsConfidence(
  defaults: SmartDefaults,
  historyLength: number
): number {
  let confidence = 0;

  // History-based defaults are more reliable
  if (historyLength >= 5) confidence += 0.3;
  else if (historyLength >= 2) confidence += 0.15;

  // Each field adds confidence
  if (defaults.techStack) confidence += 0.2;
  if (defaults.platform) confidence += 0.15;
  if (defaults.vibe) confidence += 0.2;
  if (defaults.model) confidence += 0.15;

  return Math.min(1, confidence);
}
