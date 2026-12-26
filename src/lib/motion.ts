import type { Transition, Variants } from "framer-motion";

/**
 * Cohesive motion system for the Personal Game Hub.
 * Material-inspired deceleration curve with crisp, tactile springs.
 */
export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 440,
  damping: 32,
  mass: 0.8,
};

export const SPRING_SOFT: Transition = {
  type: "spring",
  stiffness: 280,
  damping: 26,
};

export const TRANSITION_FAST: Transition = {
  duration: 0.18,
  ease: MOTION_EASE,
};

export const TRANSITION_MEDIUM: Transition = {
  duration: 0.28,
  ease: MOTION_EASE,
};

export const fadeSlideUp: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.26, ease: MOTION_EASE },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.16, ease: MOTION_EASE },
  },
};

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

export const cardItemVariants: Variants = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.24, ease: MOTION_EASE },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.15, ease: MOTION_EASE },
  },
};

export const modalBackdropVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.16 } },
};

export const modalPanelVariants: Variants = {
  initial: { opacity: 0, scale: 0.95, y: 12 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: SPRING_SNAPPY,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 8,
    transition: { duration: 0.15, ease: MOTION_EASE },
  },
};
