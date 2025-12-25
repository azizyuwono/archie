"use client";

import { useState, useCallback, useRef, useEffect } from "react";

interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

interface UseUndoRedoOptions {
  maxHistory?: number;
  debounceMs?: number;
}

export function useUndoRedo<T>(initialValue: T, options: UseUndoRedoOptions = {}) {
  const { maxHistory = 50, debounceMs = 500 } = options;

  const [state, setState] = useState<HistoryState<T>>({
    past: [],
    present: initialValue,
    future: [],
  });

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastValueRef = useRef<T>(initialValue);

  // Sync external value changes (e.g., from streaming)
  const syncValue = useCallback((value: T) => {
    lastValueRef.current = value;
    setState(prev => ({
      ...prev,
      present: value,
    }));
  }, []);

  // Set value with history tracking (debounced)
  const setValue = useCallback((value: T) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Immediate update for UI responsiveness
    setState(prev => ({
      ...prev,
      present: value,
    }));

    // Debounced history save
    debounceRef.current = setTimeout(() => {
      setState(prev => {
        // Don't save if value hasn't meaningfully changed
        if (prev.present === lastValueRef.current) return prev;

        const newPast = [...prev.past, lastValueRef.current].slice(-maxHistory);
        lastValueRef.current = value;

        return {
          past: newPast,
          present: value,
          future: [], // Clear future on new edit
        };
      });
    }, debounceMs);
  }, [debounceMs, maxHistory]);

  // Undo action
  const undo = useCallback(() => {
    setState(prev => {
      if (prev.past.length === 0) return prev;

      const previous = prev.past[prev.past.length - 1];
      const newPast = prev.past.slice(0, -1);

      lastValueRef.current = previous;

      return {
        past: newPast,
        present: previous,
        future: [prev.present, ...prev.future],
      };
    });
  }, []);

  // Redo action
  const redo = useCallback(() => {
    setState(prev => {
      if (prev.future.length === 0) return prev;

      const next = prev.future[0];
      const newFuture = prev.future.slice(1);

      lastValueRef.current = next;

      return {
        past: [...prev.past, prev.present],
        present: next,
        future: newFuture,
      };
    });
  }, []);

  // Clear history
  const clearHistory = useCallback(() => {
    setState(prev => ({
      past: [],
      present: prev.present,
      future: [],
    }));
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if we're in an editable element
      const target = e.target as HTMLElement;
      const isEditable = target.tagName === "TEXTAREA" || target.tagName === "INPUT" || target.isContentEditable;
      
      if (!isEditable) return;

      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        if (e.shiftKey) {
          e.preventDefault();
          redo();
        } else {
          e.preventDefault();
          undo();
        }
      }

      // Ctrl+Y for redo (Windows style)
      if ((e.ctrlKey || e.metaKey) && e.key === "y") {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return {
    value: state.present,
    setValue,
    syncValue,
    undo,
    redo,
    clearHistory,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    historyLength: state.past.length,
  };
}
