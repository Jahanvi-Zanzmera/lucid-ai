import { useCallback } from "react";

interface MagneticPullParams {
  draggedPos: { x: number; y: number };
  targetPos: { x: number; y: number };
  threshold: number;
  pullRange: number;
}

/**
 * Calculate magnetic pull force and adjusted position
 * Returns the adjusted position with magnetic acceleration
 */
export const useMagneticPull = () => {
  const calculateMagneticPull = useCallback(
    ({
      draggedPos,
      targetPos,
      threshold = 100,
      pullRange = 150,
    }: MagneticPullParams): { x: number; y: number; pullStrength: number } => {
      const dx = targetPos.x - draggedPos.x;
      const dy = targetPos.y - draggedPos.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // No pull if outside range
      if (distance > pullRange) {
        return { ...draggedPos, pullStrength: 0 };
      }

      // Calculate pull strength (0 to 1)
      // Stronger as it gets closer to threshold
      const normalizedDistance = Math.max(0, (pullRange - distance) / (pullRange - threshold));
      const pullStrength = Math.pow(normalizedDistance, 2); // Quadratic easing

      // Apply magnetic acceleration
      const pullX = (dx / distance) * pullStrength * 8; // 8px max pull per frame
      const pullY = (dy / distance) * pullStrength * 8;

      return {
        x: draggedPos.x + pullX,
        y: draggedPos.y + pullY,
        pullStrength,
      };
    },
    []
  );

  return { calculateMagneticPull };
};

