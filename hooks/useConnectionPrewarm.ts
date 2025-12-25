"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";

type PrewarmStatus = "idle" | "warming" | "ready" | "error";

interface UseConnectionPrewarmOptions {
  onReady?: () => void;
  onError?: (error: string) => void;
}

export function useConnectionPrewarm(options: UseConnectionPrewarmOptions = {}) {
  const [status, setStatus] = useState<PrewarmStatus>("idle");
  const [latency, setLatency] = useState<number | null>(null);
  const prewarmPromise = useRef<Promise<void> | null>(null);
  
  // Stabilize callbacks using useRef to prevent dependency change
  const optionsRef = useRef(options);
  
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const prewarm = useCallback(
    async (apiKey: string, modelId: string = "gemini-2.5-flash"): Promise<boolean> => {
      // Validate inputs
      if (!apiKey || !apiKey.trim()) return false;

      // Already warming or ready
      if (status === "warming" || status === "ready") {
        if (prewarmPromise.current) {
          await prewarmPromise.current;
        }
        return status === "ready";
      }

      setStatus("warming");
      const startTime = performance.now();

      prewarmPromise.current = (async () => {
        try {
          const genAI = new GoogleGenerativeAI(apiKey);

          // Zero-cost prewarm: use countTokens to establish connection without generating content
          // This validates the API key and warms the connection with minimal cost (no output tokens)
          const model = genAI.getGenerativeModel({ model: modelId });
          await model.countTokens("prewarm");

          const elapsed = Math.round(performance.now() - startTime);
          setLatency(elapsed);
          setStatus("ready");
          optionsRef.current.onReady?.();
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : "Prewarm failed";
          // Don't set error state for pre-warm, just log it. 
          // We don't want to block the user if pre-warm fails silently.
          console.warn("Connection pre-warm failed:", message);
          setStatus("idle"); // Reset to idle so actual request tries again normally
          optionsRef.current.onError?.(message);
          // Do not rethrow, just let it fail silently
        }
      })();

      try {
        await prewarmPromise.current;
        return true;
      } catch {
        return false;
      }
    },
    [status] // Only depend on status, not options
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setLatency(null);
    prewarmPromise.current = null;
  }, []);

  return {
    status,
    latency,
    prewarm,
    reset,
    isReady: status === "ready",
    isWarming: status === "warming",
  };
}

