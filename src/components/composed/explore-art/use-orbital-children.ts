import { useState, useEffect } from "react";

interface OrbitalChild {
  index: number;
  angle: number;
  radius: number;
  label: string;
}

/**
 * Calculate orbital positions for child nodes around parent
 */
export const useOrbitalChildren = (
  parentIndex: number | null,
  children: number[],
  time: number
): OrbitalChild[] => {
  const [orbitalChildren, setOrbitalChildren] = useState<OrbitalChild[]>([]);

  useEffect(() => {
    if (!parentIndex || children.length === 0) {
      setOrbitalChildren([]);
      return;
    }

    // Calculate orbital positions
    const baseRadius = 60; // Base orbital radius
    const childrenData: OrbitalChild[] = children.map((childIndex, idx) => {
      // Distribute evenly around circle
      const angleStep = 360 / children.length;
      const baseAngle = idx * angleStep;
      // Add rotation over time (slow rotation)
      const rotationSpeed = 0.3; // degrees per second
      const currentAngle = baseAngle + (time * rotationSpeed);

      return {
        index: childIndex,
        angle: currentAngle,
        radius: baseRadius + (idx * 5), // Slight variation in radius
        label: `Child ${childIndex}`,
      };
    });

    setOrbitalChildren(childrenData);
  }, [parentIndex, children, time]);

  return orbitalChildren;
};

