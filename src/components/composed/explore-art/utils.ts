/**
 * Utility functions for coordinate transformations and calculations
 */

/**
 * Convert polar coordinates (angle in degrees, distance) to cartesian (x, y)
 */
export const polarToCartesian = (angle: number, distance: number) => {
  const radians = (angle * Math.PI) / 180;
  return {
    x: distance * Math.cos(radians),
    y: distance * Math.sin(radians),
  };
};

/**
 * Add micro-imperfection for organic feel (±2-4px variation)
 * Uses deterministic seed based on angle for consistent rendering
 */
export const addMicroVariation = (value: number, seed: number) => {
  // Simple hash function for deterministic pseudo-random
  const hash = Math.sin(seed * 12.9898) * 43758.5453;
  const variation = ((hash % 1) - 0.5) * 4; // ±2px
  return value + variation;
};

/**
 * Calculate maximum safe distance in a given direction based on viewport
 */
export const getMaxSafeDistance = (
  angle: number,
  viewportWidth: number,
  viewportHeight: number,
  margin: number
) => {
  const angleRad = (angle * Math.PI) / 180;
  const maxX = viewportWidth / 2 - margin;
  const maxY = viewportHeight / 2 - margin;

  let maxDistanceX = Infinity;
  let maxDistanceY = Infinity;

  if (Math.abs(Math.cos(angleRad)) > 0.01) {
    maxDistanceX = Math.abs(maxX / Math.cos(angleRad));
  }
  if (Math.abs(Math.sin(angleRad)) > 0.01) {
    maxDistanceY = Math.abs(maxY / Math.sin(angleRad));
  }

  return Math.min(maxDistanceX, maxDistanceY);
};

/**
 * Check if angle is vertical or horizontal
 */
export const isVerticalAngle = (angle: number) => {
  const angleRad = (angle * Math.PI) / 180;
  return Math.abs(Math.cos(angleRad)) < 0.1;
};

export const isHorizontalAngle = (angle: number) => {
  const angleRad = (angle * Math.PI) / 180;
  return Math.abs(Math.sin(angleRad)) < 0.1;
};


