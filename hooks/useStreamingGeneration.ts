"use client";

import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import type { AIModel } from "@/lib/ai-service";
import { getStoredAPIKeyAsync } from "@/lib/ai-service";

interface StreamingState {
  content: string;
  isStreaming: boolean;
  progress: number;
  error: string | null;
  retryCount: number;
}

interface UseStreamingGenerationOptions {
  onChunk?: (chunk: string) => void;
  onComplete?: (content: string) => void;
  onError?: (error: string) => void;
  maxRetries?: number;
}

export function useStreamingGeneration(options: UseStreamingGenerationOptions = {}) {
  const { maxRetries = 3 } = options;
  
  const [state, setState] = useState<StreamingState>({
    content: "",
    isStreaming: false,
    progress: 0,
    error: null,
    retryCount: 0,
  });

  const abortRef = useRef<AbortController | null>(null);

  // Stabilize callbacks using refs to prevent dependency churn
  const onChunkRef = useRef(options.onChunk);
  const onCompleteRef = useRef(options.onComplete);
  const onErrorRef = useRef(options.onError);

  useEffect(() => {
    onChunkRef.current = options.onChunk;
    onCompleteRef.current = options.onComplete;
    onErrorRef.current = options.onError;
  }, [options.onChunk, options.onComplete, options.onError]);

  const stream = useCallback(
    async (
      systemPrompt: string,
      userPrompt: string,
      model: AIModel,
      apiKey: string
    ): Promise<string> => {
      // Note: apiKey parameter kept for compatibility but not used client-side
      // API key is now stored and validated server-side via GEMINI_API_KEY env var

      // Abort any existing stream
      abortRef.current?.abort();
      abortRef.current = new AbortController();
      const signal = abortRef.current.signal;

      setState(prev => ({
        content: "",
        isStreaming: true,
        progress: 0,
        error: null,
        retryCount: prev.retryCount, // Preserve retry count
      }));

      try {
        // Get API key using the centralized helper
        let effectiveApiKey = apiKey;
        if (!effectiveApiKey) {
            effectiveApiKey = await getStoredAPIKeyAsync(model);
        }
        
        if (!effectiveApiKey) {
          throw new Error("API key not found. Please set your API key in Settings.");
        }

        // Call API route instead of Gemini SDK directly
        const response = await fetch("/api/generate-prd", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            systemPrompt,
            userPrompt,
            model,
            temperature: 0.5,
            apiKey: effectiveApiKey,
          }),
          signal,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Stream failed");
        }

        if (!response.body) {
          throw new Error("No response body");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let accumulated = "";
        let chunkCount = 0;
        const CHAR_LIMIT = 150000; // Increased limit (150k chars = ~35-40k tokens, allows comprehensive PRDs)

        while (true) {
          // Check abort signal in loop
          if (signal.aborted) {
            throw new DOMException("Request was aborted", "AbortError");
          }

          const { done, value } = await reader.read();

          if (done) {
            break;
          }

          const text = decoder.decode(value, { stream: true });

          // Skip empty chunks to prevent skeleton persistence
          if (!text) continue;

          accumulated += text;
          chunkCount++;

          // SAFETY GUARD: Prevent infinite loops
          if (accumulated.length > CHAR_LIMIT) {
             throw new Error(`Generation exceeded safety limit (${CHAR_LIMIT.toLocaleString()} chars). Aborting runaway AI.`);
          }

          // Estimate progress (rough approximation)
          const estimatedProgress = Math.min(95, chunkCount * 5);

          setState((prev) => ({
            ...prev,
            content: accumulated,
            progress: estimatedProgress,
          }));

          // Use stable ref instead of options object
          onChunkRef.current?.(text);
        }

        setState((prev) => ({
          ...prev,
          isStreaming: false,
          progress: 100,
        }));

        onCompleteRef.current?.(accumulated);
        return accumulated;
      } catch (error: unknown) {
        // Handle abort gracefully - don't report as error
        if (error instanceof DOMException && error.name === "AbortError") {
          setState((prev) => ({ ...prev, isStreaming: false }));
          return "";
        }

        const message = error instanceof Error ? error.message : "Stream failed";
        
        // Check if we should retry
        const isRetryable = 
          message.includes('network') || 
          message.includes('fetch') ||
          message.includes('timeout') ||
          message.includes('503') ||
          message.includes('502') ||
          message.includes('504');
        
        setState((prev) => {
          const newRetryCount = prev.retryCount + 1;
          const shouldRetry = isRetryable && newRetryCount <= maxRetries;
          
          return {
            ...prev,
            isStreaming: false,
            error: shouldRetry ? `Retrying... (${newRetryCount}/${maxRetries})` : message,
            retryCount: newRetryCount,
          };
        });

        onErrorRef.current?.(message);
        throw error;
      }
    },
    [maxRetries]
  );

  const abort = useCallback(() => {
    abortRef.current?.abort();
    setState((prev) => ({
      ...prev,
      isStreaming: false,
    }));
  }, []);

  const reset = useCallback(() => {
    setState({
      content: "",
      isStreaming: false,
      progress: 0,
      error: null,
      retryCount: 0,
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  return useMemo(() => ({
    content: state.content,
    isStreaming: state.isStreaming,
    progress: state.progress,
    error: state.error,
    retryCount: state.retryCount,
    stream,
    abort,
    reset,
  }), [state, stream, abort, reset]);
}
