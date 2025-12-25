"use client";

import { useCallback } from "react";

type HapticType = "tick" | "success" | "error" | "heavy" | "light" | "selection";

interface HapticPatterns {
  tick: number[];
  success: number[];
  error: number[];
  heavy: number[];
  light: number[];
  selection: number[];
}

const hapticPatterns: HapticPatterns = {
  tick: [10],
  success: [30, 50, 30, 50, 30],
  error: [50, 30, 50],
  heavy: [50],
  light: [15],
  selection: [5],
};

export function useHaptics() {
  const isSupported = typeof navigator !== "undefined" && "vibrate" in navigator;

  const trigger = useCallback(
    (type: HapticType = "tick") => {
      if (!isSupported) return false;

      const pattern = hapticPatterns[type];
      return navigator.vibrate(pattern);
    },
    [isSupported]
  );

  const tick = useCallback(() => trigger("tick"), [trigger]);
  const success = useCallback(() => trigger("success"), [trigger]);
  const error = useCallback(() => trigger("error"), [trigger]);
  const heavy = useCallback(() => trigger("heavy"), [trigger]);
  const light = useCallback(() => trigger("light"), [trigger]);
  const selection = useCallback(() => trigger("selection"), [trigger]);

  const stop = useCallback(() => {
    if (isSupported) {
      navigator.vibrate(0);
    }
  }, [isSupported]);

  return {
    isSupported,
    trigger,
    tick,
    success,
    error,
    heavy,
    light,
    selection,
    stop,
  };
}
