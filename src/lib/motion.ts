/**
 * Shared Motion spring configurations for ultra-smooth layout animations.
 * Calibrated for instant responsiveness and natural momentum.
 */

export const tabSpringTransition = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
  mass: 0.75,
};

export const filterSpringTransition = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.7,
};

export const hoverSpringTransition = {
  type: "spring" as const,
  stiffness: 360,
  damping: 30,
  mass: 0.72,
};

export const sidebarSpringTransition = {
  type: "spring" as const,
  stiffness: 320,
  damping: 34,
  mass: 0.85,
};

export const morphSpringTransition = {
  type: "spring" as const,
  stiffness: 360,
  damping: 32,
  mass: 0.78,
};
