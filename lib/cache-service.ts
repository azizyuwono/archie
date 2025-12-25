interface CachedAssets {
  masterPrompt: string;
  cursorRules: string;
  timestamp: number;
  hash: string;
}

const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours
const CACHE_PREFIX = 'prd_assets_';

/**
 * Simple string hash function
 */
export function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * Get cached assets for a PRD
 */
export function getCachedAssets(prdContent: string): CachedAssets | null {
  if (typeof window === 'undefined') return null;
  
  const hash = hashString(prdContent);
  const key = CACHE_PREFIX + hash;
  
  try {
    const cached = localStorage.getItem(key);
    if (!cached) return null;
    
    const data: CachedAssets = JSON.parse(cached);
    
    // Check expiry
    if (Date.now() - data.timestamp > CACHE_DURATION) {
      localStorage.removeItem(key);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Cache read error:', error);
    return null;
  }
}

/**
 * Cache assets for a PRD
 */
export function setCachedAssets(
  prdContent: string,
  assets: { masterPrompt: string; cursorRules: string }
): void {
  if (typeof window === 'undefined') return;
  
  const hash = hashString(prdContent);
  const key = CACHE_PREFIX + hash;
  
  try {
    const data: CachedAssets = {
      ...assets,
      hash,
      timestamp: Date.now()
    };
    
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Cache write error:', error);
  }
}

/**
 * Clear all cached assets
 */
export function clearAllCachedAssets(): void {
  if (typeof window === 'undefined') return;
  
  try {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(CACHE_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.error('Cache clear error:', error);
  }
}
