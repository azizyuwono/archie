/**
 * Design System: Design Tokens
 * 
 * Centralized design tokens for spacing, typography, shadows, and other
 * visual properties. These tokens ensure consistency across the application.
 */

// ============================================================================
// TYPOGRAPHY SCALE
// ============================================================================

/**
 * Fluid typography scale using clamp() for responsive sizing
 */
export const typography = {
  // Font families
  fontFamily: {
    display: 'var(--font-inter), system-ui, -apple-system, sans-serif',
    body: 'var(--font-inter), system-ui, -apple-system, sans-serif',
    mono: 'var(--font-jetbrains-mono), ui-monospace, monospace',
  },

  // Font sizes (fluid, responsive)
  fontSize: {
    xs: 'clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem)',      // 12px -> 14px
    sm: 'clamp(0.875rem, 0.8rem + 0.35vw, 1rem)',         // 14px -> 16px
    base: 'clamp(1rem, 0.9rem + 0.5vw, 1.125rem)',        // 16px -> 18px
    lg: 'clamp(1.125rem, 1rem + 0.625vw, 1.25rem)',       // 18px -> 20px
    xl: 'clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem)',        // 20px -> 24px
    '2xl': 'clamp(1.5rem, 1.25rem + 1.25vw, 2rem)',       // 24px -> 32px
    '3xl': 'clamp(1.875rem, 1.5rem + 1.875vw, 2.5rem)',   // 30px -> 40px
    '4xl': 'clamp(2.25rem, 1.75rem + 2.5vw, 3rem)',       // 36px -> 48px
    '5xl': 'clamp(3rem, 2.25rem + 3.75vw, 4rem)',         // 48px -> 64px
  },

  // Font weights
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  },

  // Line heights
  lineHeight: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },

  // Letter spacing
  letterSpacing: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',
  },
} as const;

// ============================================================================
// SPACING SCALE
// ============================================================================

/**
 * Consistent spacing scale (follows Tailwind's 4px base)
 */
export const spacing = {
  0: '0',
  px: '1px',
  0.5: '0.125rem',  // 2px
  1: '0.25rem',     // 4px
  1.5: '0.375rem',  // 6px
  2: '0.5rem',      // 8px
  2.5: '0.625rem',  // 10px
  3: '0.75rem',     // 12px
  3.5: '0.875rem',  // 14px
  4: '1rem',        // 16px
  5: '1.25rem',     // 20px
  6: '1.5rem',      // 24px
  7: '1.75rem',     // 28px
  8: '2rem',        // 32px
  9: '2.25rem',     // 36px
  10: '2.5rem',     // 40px
  11: '2.75rem',    // 44px
  12: '3rem',       // 48px
  14: '3.5rem',     // 56px
  16: '4rem',       // 64px
  20: '5rem',       // 80px
  24: '6rem',       // 96px
  28: '7rem',       // 112px
  32: '8rem',       // 128px

  // Semantic spacing
  section: '3rem',      // 48px
  cardPadding: '1.5rem', // 24px
  elementGap: '1rem',   // 16px
} as const;

// ============================================================================
// BORDER RADIUS
// ============================================================================

/**
 * Border radius scale
 */
export const borderRadius = {
  none: '0',
  sm: '0.25rem',      // 4px
  DEFAULT: '0.5rem',  // 8px
  md: '0.75rem',      // 12px - current default
  lg: '1rem',         // 16px
  xl: '1.25rem',      // 20px
  '2xl': '1.5rem',    // 24px
  '3xl': '2rem',      // 32px
  full: '9999px',     // Pills
  
  // Component-specific
  button: '0.5rem',   // 8px
  card: '1rem',       // 16px
  input: '0.5rem',    // 8px
  dialog: '1.25rem',  // 20px
} as const;

// ============================================================================
// SHADOWS
// ============================================================================

/**
 * Shadow scale for elevation
 */
export const shadows = {
  none: 'none',
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',

  // Colored shadows (aurora glow)
  glow: '0 0 20px hsl(263, 70%, 58%, 0.5)',
  glowLg: '0 0 40px hsl(263, 70%, 58%, 0.6)',
  glowSm: '0 0 10px hsl(263, 70%, 58%, 0.4)',
} as const;

// ============================================================================
// Z-INDEX SCALE
// ============================================================================

/**
 * Z-index scale for proper layering
 */
export const zIndex = {
  hide: -1,
  base: 0,
  dropdown: 10,
  sticky: 20,
  fixed: 30,
  modalBackdrop: 40,
  modal: 50,
  popover: 60,
  tooltip: 70,
  toast: 80,
  max: 9999,
} as const;

// ============================================================================
// BREAKPOINTS
// ============================================================================

/**
 * Responsive breakpoints (matches Tailwind defaults)
 */
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

// ============================================================================
// TRANSITIONS
// ============================================================================

/**
 * Transition duration presets
 */
export const transitionDuration = {
  instant: '150ms',
  fast: '250ms',
  normal: '350ms',
  slow: '500ms',
  slower: '750ms',
  slowest: '1000ms',
} as const;

// ============================================================================
// BACKDROP BLUR
// ============================================================================

/**
 * Backdrop blur presets for glass morphism
 */
export const backdropBlur = {
  none: 'none',
  sm: 'blur(4px)',
  DEFAULT: 'blur(8px)',
  md: 'blur(12px)',
  lg: 'blur(16px)',
  xl: 'blur(24px)',
  '2xl': 'blur(40px)',
  '3xl': 'blur(64px)',
} as const;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get spacing value by key
 */
export function getSpacing(key: keyof typeof spacing): string {
  return spacing[key];
}

/**
 * Get typography value by category and key
 */
export function getTypography<T extends keyof typeof typography>(
  category: T,
  key: keyof typeof typography[T]
): string | number {
  return typography[category][key] as string | number;
}

/**
 * Create a responsive value using clamp()
 */
export function createFluidValue(
  min: string,
  preferred: string,
  max: string
): string {
  return `clamp(${min}, ${preferred}, ${max})`;
}
