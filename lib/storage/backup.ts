/**
 * Backup & Export Utilities
 * 
 * Provides automatic backup downloads when localStorage quota is exceeded
 * and manual export/import functionality for history preservation.
 * 
 * @module lib/storage/backup
 */

import { APP_CONFIG } from '@/lib/config';

export interface BackupData {
  version: string;
  exportDate: string;
  history: unknown[];
  settings: {
    hasGeminiKey: boolean;
    // Note: API keys are NOT included in backups for security
  };
  generationState?: unknown;
}

/**
 * Export all user data as downloadable JSON file
 */
export function downloadBackup(): void {
  try {
    const backup: BackupData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      history: [],
      settings: {
        hasGeminiKey: false,
      }
    };

    // Export history
    const historyRaw = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.HISTORY);
    if (historyRaw) {
      try {
        backup.history = JSON.parse(historyRaw);
      } catch {
        console.warn('Failed to parse history during backup');
      }
    }

    // Export generation state (current work)
    const stateRaw = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GENERATION_STATE);
    if (stateRaw) {
      try {
        backup.generationState = JSON.parse(stateRaw);
      } catch {
        console.warn('Failed to parse generation state during backup');
      }
    }

    // Check if user has API keys (but don't export them)
    backup.settings.hasGeminiKey = !!localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GEMINI_KEY);

    // Create download
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vibeArchitect-backup-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    console.log('Backup downloaded successfully');
  } catch (error) {
    console.error('Backup download failed:', error);
    throw new Error('Failed to create backup file');
  }
}

/**
 * Import backup from JSON file
 */
export async function importBackup(file: File): Promise<void> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const backup: BackupData = JSON.parse(e.target?.result as string);
        
        // Validate backup structure
        if (!backup.version || !Array.isArray(backup.history)) {
          throw new Error('Invalid backup file format');
        }

        // Restore history
        if (backup.history.length > 0) {
          localStorage.setItem(
            APP_CONFIG.STORAGE_KEYS.HISTORY,
            JSON.stringify(backup.history)
          );
        }

        // Restore generation state if available
        if (backup.generationState) {
          localStorage.setItem(
            APP_CONFIG.STORAGE_KEYS.GENERATION_STATE,
            JSON.stringify(backup.generationState)
          );
        }

        resolve();
      } catch (error) {
        reject(new Error('Failed to parse backup file'));
      }
    };

    reader.onerror = () => reject(new Error('Failed to read backup file'));
    reader.readAsText(file);
  });
}

/**
 * Get storage usage statistics
 */
export function getStorageStats(): {
  historyItems: number;
  historySize: number;
  totalSize: number;
  quotaPercentage: number;
} {
  let totalSize = 0;
  let historySize = 0;
  let historyItems = 0;

  // Calculate total storage
  for (const key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      const itemSize = localStorage[key].length + key.length;
      totalSize += itemSize;

      if (key === APP_CONFIG.STORAGE_KEYS.HISTORY) {
        historySize = itemSize;
        try {
          const history = JSON.parse(localStorage[key]);
          historyItems = Array.isArray(history) ? history.length : 0;
        } catch {
          historyItems = 0;
        }
      }
    }
  }

  const quotaLimit = 5 * 1024 * 1024; // 5MB
  const quotaPercentage = (totalSize / quotaLimit) * 100;

  return {
    historyItems,
    historySize,
    totalSize,
    quotaPercentage,
  };
}

/**
 * Clear old history items to free space
 * Keeps the most recent N items
 */
export function trimHistory(keepMostRecent: number = 10): number {
  try {
    const historyRaw = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.HISTORY);
    if (!historyRaw) return 0;

    const history = JSON.parse(historyRaw);
    if (!Array.isArray(history)) return 0;

    const originalCount = history.length;
    const trimmed = history.slice(0, keepMostRecent);
    
    localStorage.setItem(
      APP_CONFIG.STORAGE_KEYS.HISTORY,
      JSON.stringify(trimmed)
    );

    return originalCount - trimmed.length;
  } catch {
    return 0;
  }
}
