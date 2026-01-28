import { useState, useEffect, useCallback } from "react";
import { APP_CONFIG } from "@/lib/config";
import { toast } from "sonner";
import { downloadBackup, getStorageStats } from "@/lib/storage/backup";

export interface HistoryItem {
  id: string;
  timestamp: number;
  inputs: {
    appName: string;
    pitch: string;
    vibe: string;
    customVibe: string;
    techStack: string;
    constraints: string;
    targetAudience: string;
    platform: string;
    model: string;
  };
  outputs: {
    prd: string;
    masterPrompt: string;
    cursorRules: string;
  };
}

const MAX_HISTORY_ITEMS = 50;

/**
 * Helper function to load history from localStorage
 */
function loadHistoryFromStorage(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  
  try {
    const stored = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.HISTORY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (error) {
    console.error("Failed to load history:", error);
  }
  return [];
}

export function useHistory() {
  // Initialize with empty array to match server-side rendering
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage after mount
  useEffect(() => {
    const stored = loadHistoryFromStorage();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHistory(stored);
    setIsLoaded(true);
  }, []);

  // Save history to localStorage with quota monitoring
  useEffect(() => {
    if (!isLoaded) return;

    const timeoutId = setTimeout(() => {
      try {
        const serialized = JSON.stringify(history);
        
        // Check quota before saving (localStorage limit is ~5MB)
        const estimatedSize = new Blob([serialized]).size;
        const stats = getStorageStats();
        
        // Warn at 80% usage
        if (stats.quotaPercentage > 80 && stats.quotaPercentage < 95) {
          toast.warning(
            `Storage ${Math.round(stats.quotaPercentage)}% full. Export backup recommended.`,
            {
              action: {
                label: 'Export Now',
                onClick: () => downloadBackup()
              },
              duration: 10000
            }
          );
        }
        
        if (estimatedSize > 4 * 1024 * 1024) { // 4MB soft limit
          console.warn("History approaching localStorage limit, trimming oldest items");
          const trimmed = history.slice(0, Math.floor(history.length / 2));
          localStorage.setItem(APP_CONFIG.STORAGE_KEYS.HISTORY, JSON.stringify(trimmed));
          toast.warning("Storage limit reached. Older items removed.");
          return;
        }
        
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.HISTORY, serialized);
      } catch (error) {
        if (error instanceof DOMException && error.name === "QuotaExceededError") {
          console.error("LocalStorage quota exceeded. Auto-downloading backup.");
          
          // Auto-download backup
          try {
            downloadBackup();
            toast.error(
              "Storage full! Backup downloaded. Clearing oldest items...",
              { duration: 8000 }
            );
          } catch {
            toast.error("Storage full and backup failed. Please export manually.");
          }
          
          // Emergency trim: keep only last 10 items
          const emergency = history.slice(0, 10);
          try {
            localStorage.setItem(APP_CONFIG.STORAGE_KEYS.HISTORY, JSON.stringify(emergency));
          } catch {
            localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.HISTORY);
          }
        } else {
          console.error("Failed to save history:", error);
          toast.error("Failed to save history. Try exporting a backup.");
        }
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timeoutId);
  }, [history, isLoaded]);

  const addToHistory = useCallback(
    (
      inputs: HistoryItem["inputs"],
      outputs: HistoryItem["outputs"]
    ) => {
      const newItem: HistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
        timestamp: Date.now(),
        inputs,
        outputs,
      };

      setHistory((prev) => {
        const updated = [newItem, ...prev];
        // Keep only the most recent items
        return updated.slice(0, MAX_HISTORY_ITEMS);
      });

      return newItem.id;
    },
    []
  );

  const deleteFromHistory = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const getHistoryItem = useCallback(
    (id: string) => {
      return history.find((item) => item.id === id) || null;
    },
    [history]
  );

  return {
    history,
    isLoaded,
    addToHistory,
    deleteFromHistory,
    clearHistory,
    getHistoryItem,
  };
}

/**
 * Format timestamp for display
 */
export function formatHistoryDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}
