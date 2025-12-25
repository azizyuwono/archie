"use client";

import { useEffect, useCallback, useRef } from "react";

/**
 * Keyboard shortcut definitions
 */
export interface Shortcut {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  alt?: boolean;
  shift?: boolean;
  handler: () => void;
  description: string;
}

interface UseKeyboardShortcutsOptions {
  enabled?: boolean;
}

/**
 * Hook for managing keyboard shortcuts
 * Supports Cmd/Ctrl modifiers and prevents conflicts with browser shortcuts
 */
export function useKeyboardShortcuts(
  shortcuts: Shortcut[],
  options: UseKeyboardShortcutsOptions = {}
) {
  const { enabled = true } = options;
  const shortcutsRef = useRef(shortcuts);

  // Keep shortcuts ref updated
  useEffect(() => {
    shortcutsRef.current = shortcuts;
  }, [shortcuts]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Ignore if user is typing in an input field
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        // Allow Escape key even in input fields
        if (event.key !== "Escape") return;
      }

      for (const shortcut of shortcutsRef.current) {
        const ctrlOrMeta = shortcut.ctrl || shortcut.meta;
        const keyMatches = event.key.toLowerCase() === shortcut.key.toLowerCase();
        const modifierMatches =
          (!ctrlOrMeta || event.ctrlKey || event.metaKey) &&
          (!shortcut.alt || event.altKey) &&
          (!shortcut.shift || event.shiftKey);

        // For non-modifier shortcuts, ensure no modifier is pressed
        const noModifier = !shortcut.ctrl && !shortcut.meta && !shortcut.alt && !shortcut.shift;
        const noModifierPressed = !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;

        if (keyMatches && (modifierMatches || (noModifier && noModifierPressed))) {
          event.preventDefault();
          shortcut.handler();
          break;
        }
      }
    },
    [enabled]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}

/**
 * Common app shortcuts
 */
export function useAppShortcuts({
  onZenMode,
  onReset,
  onGenerate,
  onBack,
  onShowHistory,
  onShowSettings,
}: {
  onZenMode?: () => void;
  onReset?: () => void;
  onGenerate?: () => void;
  onBack?: () => void;
  onShowHistory?: () => void;
  onShowSettings?: () => void;
}) {
  const shortcuts: Shortcut[] = [];

  if (onZenMode) {
    shortcuts.push({
      key: ".",
      ctrl: true,
      handler: onZenMode,
      description: "Toggle Zen Mode",
    });
  }

  if (onReset) {
    shortcuts.push({
      key: "r",
      ctrl: true,
      shift: true,
      handler: onReset,
      description: "Reset Form",
    });
  }

  if (onGenerate) {
    shortcuts.push({
      key: "Enter",
      ctrl: true,
      handler: onGenerate,
      description: "Generate",
    });
  }

  if (onBack) {
    shortcuts.push({
      key: "Escape",
      handler: onBack,
      description: "Go Back",
    });
  }

  if (onShowHistory) {
    shortcuts.push({
      key: "h",
      ctrl: true,
      handler: onShowHistory,
      description: "Show History",
    });
  }

  if (onShowSettings) {
    shortcuts.push({
      key: ",",
      ctrl: true,
      handler: onShowSettings,
      description: "Open Settings",
    });
  }

  useKeyboardShortcuts(shortcuts);

  return shortcuts;
}

/**
 * Format shortcut for display (e.g., "⌘." or "Ctrl+.")
 */
export function formatShortcut(shortcut: Shortcut): string {
  const isMac = typeof navigator !== "undefined" && navigator.platform.includes("Mac");
  const parts: string[] = [];

  if (shortcut.ctrl || shortcut.meta) {
    parts.push(isMac ? "⌘" : "Ctrl");
  }
  if (shortcut.alt) {
    parts.push(isMac ? "⌥" : "Alt");
  }
  if (shortcut.shift) {
    parts.push(isMac ? "⇧" : "Shift");
  }

  // Format special keys
  let key = shortcut.key;
  if (key === "Enter") key = "↵";
  if (key === "Escape") key = "Esc";
  if (key === " ") key = "Space";

  parts.push(key.toUpperCase());

  return parts.join(isMac ? "" : "+");
}
