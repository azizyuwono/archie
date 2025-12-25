/**
 * Design System: Color Palette
 * 
 * Type-safe color system with HSL values and semantic naming.
 * Follows the aurora theme established in globals.css.
 */

// ============================================================================
// AURORA COLORS
// ============================================================================

export const auroraColors = {
  aurora1: 'hsl(263, 70%, 58%)', // Electric Violet
  aurora2: 'hsl(292, 84%, 61%)', // Cyber Fuchsia
  aurora3: 'hsl(199, 89%, 48%)', // Deep Cyan
  aurora4: 'hsl(210, 100%, 50%)', // Deep Indigo
} as const;

// ============================================================================
// SEMANTIC COLORS
// ============================================================================

/**
 * Semantic color system for consistent usage
 */
export const semanticColors = {
  // Accent colors
  accent: {
    primary: 'hsl(263, 70%, 58%)',
    glow: 'hsl(263, 70%, 58%, 0.2)',
    hover: 'hsl(263, 70%, 65%)',
    active: 'hsl(263, 70%, 50%)',
  },

  // Surface colors (light mode)
  surface: {
    glass: 'hsl(240, 10%, 98%, 0.7)',
    card: 'hsl(0, 0%, 100%)',
    elevated: 'hsl(0, 0%, 100%, 0.9)',
  },

  // Surface colors (dark mode)
  surfaceDark: {
    glass: 'hsl(240, 6%, 8%, 0.6)',
    card: 'hsl(240, 10%, 3.9%)',
    elevated: 'hsl(240, 6%, 12%)',
  },

  // Status colors with aurora tint
  status: {
    success: 'hsl(142, 71%, 45%)',
    successBg: 'hsl(142, 71%, 45%, 0.1)',
    warning: 'hsl(38, 92%, 50%)',
    warningBg: 'hsl(38, 92%, 50%, 0.1)',
    error: 'hsl(0, 84%, 60%)',
    errorBg: 'hsl(0, 84%, 60%, 0.1)',
    info: 'hsl(199, 89%, 48%)',
    infoBg: 'hsl(199, 89%, 48%, 0.1)',
  },

  // Text colors
  text: {
    primary: 'hsl(240, 10%, 3.9%)',
    primaryDark: 'hsl(0, 0%, 98%)',
    secondary: 'hsl(240, 3.8%, 46.1%)',
    secondaryDark: 'hsl(240, 5%, 64.9%)',
    muted: 'hsl(240, 5%, 64%)',
    mutedDark: 'hsl(240, 5%, 46%)',
  },

  // Border colors
  border: {
    light: 'hsl(240, 5.9%, 90%)',
    dark: 'hsl(240, 3.7%, 15.9%)',
    glass: 'hsl(0, 0%, 100%, 0.1)',
    glassDark: 'hsl(0, 0%, 100%, 0.05)',
  },
} as const;

// ============================================================================
// GRADIENT DEFINITIONS
// ============================================================================

export const gradients = {
  /**
   * Aurora gradient for hero text
   */
  aurora: 'linear-gradient(135deg, hsl(263, 70%, 58%), hsl(292, 84%, 61%))',

  /**
   * Subtle background gradient
   */
  subtleAurora: 'linear-gradient(180deg, hsl(263, 70%, 58%, 0.05) 0%, transparent 100%)',

  /**
   * Card hover gradient
   */
  cardHover: 'linear-gradient(135deg, hsl(263, 70%, 58%, 0.1), hsl(292, 84%, 61%, 0.1))',

  /**
   * Glass surface gradient
   */
  glass: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05))',

  /**
   * Dark glass gradient
   */
  glassDark: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02))',

  /**
   * Mesh gradient for backgrounds
   */
  mesh: `
    radial-gradient(at 40% 20%, hsl(263, 70%, 58%, 0.3) 0px, transparent 50%),
    radial-gradient(at 80% 0%, hsl(292, 84%, 61%, 0.3) 0px, transparent 50%),
    radial-gradient(at 0% 50%, hsl(199, 89%, 48%, 0.3) 0px, transparent 50%),
    radial-gradient(at 80% 50%, hsl(210, 100%, 50%, 0.3) 0px, transparent 50%)
  `,
} as const;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Convert HSL to RGB
 */
export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 60) {
    r = c; g = x; b = 0;
  } else if (60 <= h && h < 120) {
    r = x; g = c; b = 0;
  } else if (120 <= h && h < 180) {
    r = 0; g = c; b = x;
  } else if (180 <= h && h < 240) {
    r = 0; g = x; b = c;
  } else if (240 <= h && h < 300) {
    r = x; g = 0; b = c;
  } else if (300 <= h && h < 360) {
    r = c; g = 0; b = x;
  }

  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255)
  ];
}

/**
 * Create a color with alpha channel
 */
export function withAlpha(color: string, alpha: number): string {
  // Assumes HSL color format
  const match = color.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
  if (!match) return color;

  const [, h, s, l] = match;
  return `hsl(${h}, ${s}%, ${l}%, ${alpha})`;
}

/**
 * Get color by theme
 */
export function getThemedColor(lightColor: string, darkColor: string, isDark: boolean): string {
  return isDark ? darkColor : lightColor;
}
