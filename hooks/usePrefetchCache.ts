"use client";

import { useRef, useCallback } from "react";
import type { GenerationOutput } from "@/lib/ai-service";

interface CacheEntry {
  data: GenerationOutput;
  timestamp: number;
  hash: string;
}

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Collision-resistant hash function (cyrb53)
 * Better distribution than simple multiplication hash
 * @see https://github.com/bryc/code/blob/master/jshash/experimental/cyrb53.js
 */
function hashContent(content: string, seed = 0): string {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  
  for (let i = 0; i < content.length; i++) {
    const ch = content.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  
  // Return a 53-bit hash as a hex string for better uniqueness
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

/**
 * Prefetch cache for code assets.
 * Stores prefetched results to enable instant display when user navigates to Step 3.
 */
export function usePrefetchCache() {
  const cache = useRef<Map<string, CacheEntry>>(new Map());
  const pending = useRef<Map<string, Promise<GenerationOutput>>>(new Map());

  /**
   * Generate cache key from inputs
   */
  const getCacheKey = useCallback((prd: string, vibe: string, platform: string): string => {
    return hashContent(`${prd}|${vibe}|${platform}`);
  }, []);

  /**
   * Get cached result if available and not expired
   */
  const get = useCallback((prd: string, vibe: string, platform: string): GenerationOutput | null => {
    const key = getCacheKey(prd, vibe, platform);
    const entry = cache.current.get(key);

    if (!entry) return null;

    // Check if expired
    if (Date.now() - entry.timestamp > CACHE_TTL) {
      cache.current.delete(key);
      return null;
    }

    return entry.data;
  }, [getCacheKey]);

  /**
   * Store result in cache
   */
  const set = useCallback((
    prd: string,
    vibe: string,
    platform: string,
    data: GenerationOutput
  ): void => {
    const key = getCacheKey(prd, vibe, platform);
    cache.current.set(key, {
      data,
      timestamp: Date.now(),
      hash: key,
    });
  }, [getCacheKey]);

  /**
   * Prefetch assets in background
   */
  const prefetch = useCallback(async (
    prd: string,
    vibe: string,
    platform: string,
    fetcher: () => Promise<GenerationOutput>
  ): Promise<GenerationOutput | null> => {
    const key = getCacheKey(prd, vibe, platform);

    // Validate inputs to prevent bad requests
    if (!prd || !platform) return null;

    // Already cached?
    const cached = get(prd, vibe, platform);
    if (cached) return cached;

    // Already fetching?
    const pendingFetch = pending.current.get(key);
    if (pendingFetch) return pendingFetch;

    // Start fetch
    const fetchPromise = fetcher().then((data) => {
      set(prd, vibe, platform, data);
      pending.current.delete(key);
      return data;
    }).catch((error) => {
      pending.current.delete(key);
      throw error;
    });

    pending.current.set(key, fetchPromise);
    return fetchPromise;
  }, [getCacheKey, get, set]);

  /**
   * Check if we have a cached result
   */
  const has = useCallback((prd: string, vibe: string, platform: string): boolean => {
    return get(prd, vibe, platform) !== null;
  }, [get]);

  /**
   * Check if a prefetch is in progress
   */
  const isPending = useCallback((prd: string, vibe: string, platform: string): boolean => {
    const key = getCacheKey(prd, vibe, platform);
    return pending.current.has(key);
  }, [getCacheKey]);

  /**
   * Clear all cache
   */
  const clear = useCallback((): void => {
    cache.current.clear();
    pending.current.clear();
  }, []);

  return {
    get,
    set,
    prefetch,
    has,
    isPending,
    clear,
  };
}
