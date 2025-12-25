"use client";

import { useCallback } from "react";
import { toast } from "@/components/ui/sonner";
import type { AIServiceError } from "@/lib/ai-service";

/**
 * Centralized error handling hook for AI generation errors.
 * Provides consistent error messages and recovery actions.
 */

interface UseErrorHandlerOptions {
  onInvalidApiKey?: () => void;
  onRateLimit?: () => void;
  onTimeout?: () => void;
}

interface ErrorHandler {
  handleError: (error: AIServiceError | Error | unknown) => void;
  handleValidationError: (message: string) => void;
  handleNetworkError: () => void;
}

export function useErrorHandler(options: UseErrorHandlerOptions = {}): ErrorHandler {
  const handleError = useCallback((error: AIServiceError | Error | unknown) => {
    console.error("Generation error:", error);

    // Handle AIServiceError with specific codes
    if (error && typeof error === "object" && "code" in error) {
      const aiError = error as AIServiceError;
      
      switch (aiError.code) {
        case "TIMEOUT":
          toast.error("Request timed out. Try again", {
            duration: 5000,
          });
          options.onTimeout?.();
          break;

        case "INVALID_API_KEY":
          toast.error("Invalid API key. Check your settings", {
            action: {
              label: "Settings",
              onClick: () => {
                // Trigger settings dialog open (handled by parent)
                options.onInvalidApiKey?.();
              },
            },
          });
          options.onInvalidApiKey?.();
          break;

        case "RATE_LIMIT":
          toast.error("Rate limit hit. Wait a moment", {
            duration: 8000,
          });
          options.onRateLimit?.();
          break;

        case "PARSE_ERROR":
          toast.error("AI response issue. Try rephrasing", {
            duration: 5000,
          });
          break;

        case "NETWORK_ERROR":
          toast.error("Network error. Check your connection", {
            duration: 5000,
          });
          break;

        default:
          toast.error(aiError.message || "An unexpected error occurred.", {
            duration: 5000,
          });
      }
      return;
    }

    // Handle generic Error objects
    if (error instanceof Error) {
      toast.error(error.message || "An unexpected error occurred.");
      return;
    }

    // Fallback for unknown error types
    toast.error("Something went wrong. Try again");
  }, [options]);

  const handleValidationError = useCallback((message: string) => {
    toast.error(message, {
      duration: 4000,
    });
  }, []);

  const handleNetworkError = useCallback(() => {
    toast.error("You're offline. Check your connection", {
      duration: 5000,
    });
  }, []);

  return {
    handleError,
    handleValidationError,
    handleNetworkError,
  };
}

/**
 * Type guard to check if an error is an AIServiceError
 */
export function isAIServiceError(error: unknown): error is AIServiceError {
  return (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    "message" in error &&
    typeof (error as AIServiceError).code === "string"
  );
}
