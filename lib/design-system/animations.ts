/**
 * Design System: Animation Variants & Transitions
 * 
 * Centralized Framer Motion animation configurations for consistent
 * motion design across the application.
 */

import type { Variants, Transition } from 'framer-motion';

// ============================================================================
// ANIMATION VARIANTS
// ============================================================================

export const animations = {
  /**
   * Fade in with upward motion - perfect for cards and panels
   */
  fadeInUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  } as Variants,

  /**
   * Fade in with downward motion - good for dropdowns
   */
  fadeInDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
  } as Variants,

  /**
   * Scale in from center - attention-grabbing for modals
   */
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  } as Variants,

  /**
   * Slide in from right - good for sidebars
   */
  slideInFromRight: {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 50 },
  } as Variants,

  /**
   * Slide in from left
   */
  slideInFromLeft: {
    initial: { opacity: 0, x: -50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  } as Variants,

  /**
   * Expand vertically - for accordions
   */
  expandVertical: {
    initial: { opacity: 0, height: 0 },
    animate: { opacity: 1, height: 'auto' },
    exit: { opacity: 0, height: 0 },
  } as Variants,

  /**
   * Gentle float - subtle hover effect
   */
  float: {
    initial: { y: 0 },
    animate: { 
      y: [-2, 2, -2],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: 'easeInOut'
      }
    },
  } as Variants,

  /**
   * Stagger container for lists
   */
  staggerContainer: {
    animate: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  } as Variants,

  /**
   * Stagger item - use within staggerContainer
   */
  staggerItem: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  } as Variants,
} as const;

// ============================================================================
// TRANSITION EASINGS
// ============================================================================

/**
 * Custom easing curves for brand-consistent motion
 */
export const transitions = {
  /**
   * Smooth, apple-like easing
   */
  smooth: [0.25, 1, 0.5, 1] as [number, number, number, number],

  /**
   * Bouncy, playful feel
   */
  bounce: [0.68, -0.55, 0.265, 1.55] as [number, number, number, number],

  /**
   * Snappy, instant feel
   */
  snap: [0.4, 0, 0.2, 1] as [number, number, number, number],

  /**
   * Gentle, relaxed
   */
  gentle: [0.33, 1, 0.68, 1] as [number, number, number, number],
} as const;

// ============================================================================
// SPRING CONFIGURATIONS
// ============================================================================

/**
 * Spring physics presets for natural motion
 */
export const springs = {
  /**
   * Soft spring - gentle, smooth
   */
  soft: {
    type: 'spring' as const,
    stiffness: 100,
    damping: 15,
  },

  /**
   * Snappy spring - quick, responsive
   */
  snappy: {
    type: 'spring' as const,
    stiffness: 300,
    damping: 30,
  },

  /**
   * Bouncy spring - playful, energetic
   */
  bouncy: {
    type: 'spring' as const,
    stiffness: 400,
    damping: 20,
  },

  /**
   * Smooth spring - balanced
   */
  smooth: {
    type: 'spring' as const,
    stiffness: 200,
    damping: 25,
  },
} as const;

// ============================================================================
// DURATION PRESETS
// ============================================================================

export const durations = {
  instant: 0.15,
  fast: 0.25,
  normal: 0.35,
  slow: 0.5,
  verySlow: 0.75,
} as const;

// ============================================================================
// HOVER & TAP EFFECTS
// ============================================================================

/**
 * Common hover/tap animations for interactive elements
 */
export const interactionEffects = {
  /**
   * Lift effect - elevate on hover
   */
  lift: {
    whileHover: { y: -4, scale: 1.02 },
    whileTap: { scale: 0.98 },
    transition: { duration: durations.fast, ease: transitions.smooth },
  },

  /**
   * Scale effect - grow on hover
   */
  scale: {
    whileHover: { scale: 1.05 },
    whileTap: { scale: 0.95 },
    transition: { duration: durations.fast, ease: transitions.snap },
  },

  /**
   * Glow effect - for primary buttons
   */
  glow: {
    whileHover: { scale: 1.02, boxShadow: '0 0 20px rgba(139, 92, 246, 0.5)' },
    whileTap: { scale: 0.98 },
    transition: { duration: durations.fast },
  },

  /**
   * Subtle scale - minimal feedback
   */
  subtle: {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
    transition: { duration: durations.instant },
  },

  /**
   * Magnetic effect - gentle pull toward cursor
   */
  magnetic: {
    whileHover: { scale: 1.05, y: -2 },
    whileTap: { scale: 0.95 },
    transition: springs.soft,
  },
} as const;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Create a transition with specific easing and duration
 */
export function createTransition(
  duration: number = durations.normal,
  easing: typeof transitions[keyof typeof transitions] = transitions.smooth
): Transition {
  return {
    duration,
    ease: easing,
  };
}

/**
 * Create a stagger animation
 */
export function createStagger(
  staggerDelay: number = 0.1,
  delayChildren: number = 0
): Transition {
  return {
    staggerChildren: staggerDelay,
    delayChildren,
  };
}
