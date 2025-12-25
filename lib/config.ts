
export const APP_CONFIG = {
  // AI Generation Timeout (90 seconds to match UI expectations)
  TIMEOUT_MS: 90000,
  
  // Cooldown between generation requests
  GENERATE_COOLDOWN_MS: 2000,
  
  // LocalStorage Keys
  STORAGE_KEYS: {
    GEMINI_KEY: "vibeArchitect_gemini_key",
    DRAFT: "vibeArchitect_draft",
    HISTORY: "vibeArchitect_history",
    GENERATION_STATE: "vibeArchitect_generation_state",
  },
} as const;
