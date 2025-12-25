/**
 * Design System: Central Export
 * 
 * Single entry point for all design system utilities, tokens, and configurations.
 */

// Export all animation utilities
export {
  animations,
  transitions,
  springs,
  durations,
  interactionEffects,
  createTransition,
  createStagger,
} from './animations';

// Export all color utilities
export {
  auroraColors,
  semanticColors,
  gradients,
  hslToRgb,
  withAlpha,
  getThemedColor,
} from './colors';

// Export all design tokens
export {
  typography,
  spacing,
  borderRadius,
  shadows,
  zIndex,
  breakpoints,
  transitionDuration,
  backdropBlur,
  getSpacing,
  getTypography,
  createFluidValue,
} from './tokens';

// Re-export types
export type { Variants, Transition } from 'framer-motion';
