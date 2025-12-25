/**
 * Vibe inference from app name using sentiment analysis and keyword matching.
 * This enables "Smart Defaults" - no more asking the user to pick a vibe.
 */

const VIBE_KEYWORDS: Record<string, string[]> = {
  minimalist: [
    "simple", "clean", "minimal", "zen", "calm", "clarity", "focus",
    "pure", "quiet", "serene", "neat", "tidy", "streamline"
  ],
  "dark-luxury": [
    "dark", "luxury", "premium", "elite", "noir", "shadow", "night",
    "exclusive", "opulent", "prestige", "blackout", "obsidian"
  ],
  cyberpunk: [
    "cyber", "neon", "future", "synth", "matrix", "tech", "hack",
    "digital", "virtual", "glitch", "dystopia", "chrome", "synth"
  ],
  glassmorphism: [
    "glass", "blur", "frost", "crystal", "aurora", "glow",
    "translucent", "ice", "prism", "shimmer", "ethereal"
  ],
  neobrutalism: [
    "bold", "pop", "bright", "loud", "fun", "play", "wild",
    "punk", "raw", "quirky", "weird", "crazy", "radical"
  ],
  retro: [
    "retro", "vintage", "classic", "arcade", "pixel", "nostalgia",
    "80s", "90s", "throwback", "old", "antique", "legacy"
  ],
};

// Sentiment-based fallback patterns
const SENTIMENT_PATTERNS = {
  positive: {
    words: ["joy", "happy", "love", "bright", "sun", "light", "smile", "dream"],
    vibe: "neobrutalism",
  },
  dark: {
    words: ["shadow", "night", "dark", "deep", "void", "abyss", "mystery"],
    vibe: "dark-luxury",
  },
  tech: {
    words: ["ai", "ml", "data", "cloud", "api", "code", "dev", "sync", "flow"],
    vibe: "minimalist",
  },
  creative: {
    words: ["art", "design", "create", "studio", "craft", "make", "build"],
    vibe: "glassmorphism",
  },
};

/**
 * Infer the best vibe from an app name.
 * Returns null if confidence is too low.
 */
export function inferVibeFromAppName(appName: string): string | null {
  if (!appName || appName.length < 2) return null;

  const name = appName.toLowerCase().replace(/[^a-z0-9]/g, " ");
  const words = name.split(/\s+/).filter(Boolean);

  // Strategy 1: Direct keyword matching
  for (const [vibe, keywords] of Object.entries(VIBE_KEYWORDS)) {
    const matches = keywords.filter((kw) =>
      words.some((word) => word.includes(kw) || kw.includes(word))
    );
    if (matches.length > 0) {
      return vibe;
    }
  }

  // Strategy 2: Sentiment-based fallback
  for (const pattern of Object.values(SENTIMENT_PATTERNS)) {
    if (pattern.words.some((w) => name.includes(w))) {
      return pattern.vibe;
    }
  }

  // Strategy 3: Name length/structure heuristics
  if (appName.length <= 4) {
    return "minimalist"; // Short names → minimal aesthetic
  }

  if (/^[A-Z][a-z]+[A-Z]/.test(appName)) {
    return "glassmorphism"; // CamelCase → modern tech
  }

  return null; // Low confidence, don't suggest
}

/**
 * Infer tech stack from app description/pitch.
 */
export function inferTechStackFromPitch(pitch: string): string | null {
  if (!pitch) return null;

  const p = pitch.toLowerCase();

  // Mobile indicators
  if (/\b(ios|android|mobile app|phone|tablet)\b/i.test(p)) {
    if (/\b(cross.?platform|both platforms)\b/i.test(p)) {
      return "Flutter, Dart, Riverpod";
    }
    return "React Native, TypeScript, Expo";
  }

  // AI/ML indicators
  if (/\b(ai|machine learning|ml|gpt|llm|chatbot)\b/i.test(p)) {
    return "Next.js, TypeScript, TailwindCSS, OpenAI API";
  }

  // E-commerce
  if (/\b(shop|store|ecommerce|checkout|cart|payment)\b/i.test(p)) {
    return "Next.js, TypeScript, Stripe, Prisma, PostgreSQL";
  }

  // Real-time/collaboration
  if (/\b(real.?time|collaborative|multiplayer|chat|live)\b/i.test(p)) {
    return "Next.js, TypeScript, Socket.io, Redis";
  }

  // Default web stack
  return "Next.js, TypeScript, TailwindCSS, Shadcn UI";
}

/**
 * Detect preferred platform from user agent.
 */
export function detectUserPlatformPreference(): string {
  if (typeof navigator === "undefined") return "web";

  const ua = navigator.userAgent.toLowerCase();

  // Mobile device
  if (/android|iphone|ipad|ipod/i.test(ua)) {
    return "mobile";
  }

  // Tablet
  if (/ipad|tablet/i.test(ua)) {
    return "cross-platform";
  }

  // Developer tools check (rough heuristic)
  if (typeof window !== "undefined" && window.outerWidth - window.innerWidth > 100) {
    // DevTools likely open → developer user → prefer web
    return "web";
  }

  return "web";
}
