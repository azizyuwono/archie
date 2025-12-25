"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import type { AIModel } from "@/lib/ai-service";

interface GenerationStats {
  averageTimeMs: Record<AIModel, number>;
  sampleCount: Record<AIModel, number>;
}

const STORAGE_KEY = "vibeArchitect_generation_stats";

// Default estimated times (in ms) based on typical Gemini response times
const DEFAULT_ESTIMATES: Record<string, number> = {
  "gemini-2.5-flash": 8000,
  "gemini-2.5-flash-lite": 5000,
  "gemini-3-flash": 10000,
  "gemini-1.5-flash": 6000,
  "gemini-1.5-pro": 15000,
};

function getInitialStats(): GenerationStats {
  if (typeof window === "undefined") {
    return { averageTimeMs: {} as Record<AIModel, number>, sampleCount: {} as Record<AIModel, number> };
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // Ignore parse errors
  }

  return { averageTimeMs: {} as Record<AIModel, number>, sampleCount: {} as Record<AIModel, number> };
}

export function useProgressEstimation(model: AIModel) {
  const [stats, setStats] = useState<GenerationStats>(getInitialStats);
  const [isActive, setIsActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [estimatedTotalMs, setEstimatedTotalMs] = useState(0);

  const startTimeRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Get estimated time for current model
  const getEstimatedTime = useCallback((forModel: AIModel): number => {
    return stats.averageTimeMs[forModel] || DEFAULT_ESTIMATES[forModel] || 8000;
  }, [stats.averageTimeMs]);

  // Start tracking
  const start = useCallback(() => {
    const estimated = getEstimatedTime(model);
    setEstimatedTotalMs(estimated);
    setElapsedMs(0);
    setProgress(0);
    setIsActive(true);
    startTimeRef.current = Date.now();

    // Update progress every 100ms
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      setElapsedMs(elapsed);

      // Asymptotic progress: approaches 95% but never reaches 100% until complete
      // Uses easing function for more natural feel
      const rawProgress = elapsed / estimated;
      const easedProgress = 1 - Math.exp(-3 * rawProgress); // Exponential ease-out
      setProgress(Math.min(95, easedProgress * 100));
    }, 100);
  }, [model, getEstimatedTime]);

  // Complete tracking and record stats
  const complete = useCallback(() => {
    if (!isActive) return;

    const elapsed = Date.now() - startTimeRef.current;
    setProgress(100);
    setIsActive(false);

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Update running average
    setStats(prev => {
      const currentAvg = prev.averageTimeMs[model] || elapsed;
      const currentCount = prev.sampleCount[model] || 0;

      // Weighted moving average (last 10 samples)
      const weight = Math.min(currentCount, 10);
      const newAvg = (currentAvg * weight + elapsed) / (weight + 1);

      const newStats = {
        averageTimeMs: { ...prev.averageTimeMs, [model]: Math.round(newAvg) },
        sampleCount: { ...prev.sampleCount, [model]: currentCount + 1 },
      };

      // Persist to localStorage
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newStats));
      } catch {
        // Ignore storage errors
      }

      return newStats;
    });
  }, [isActive, model]);

  // Cancel tracking
  const cancel = useCallback(() => {
    setIsActive(false);
    setProgress(0);
    setElapsedMs(0);

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Format time remaining
  const formatTimeRemaining = useCallback((): string => {
    if (!isActive || progress >= 95) return "Almost done...";

    const remaining = Math.max(0, estimatedTotalMs - elapsedMs);
    const seconds = Math.ceil(remaining / 1000);

    if (seconds <= 0) return "Almost done...";
    if (seconds < 60) return `~${seconds}s remaining`;
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `~${minutes}m ${remainingSeconds}s remaining`;
  }, [isActive, progress, estimatedTotalMs, elapsedMs]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    // State
    isActive,
    progress,
    elapsedMs,
    estimatedTotalMs,
    
    // Actions
    start,
    complete,
    cancel,
    
    // Helpers
    formatTimeRemaining,
    getEstimatedTime,
  };
}
