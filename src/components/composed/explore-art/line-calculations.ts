import type { LabelPosition } from "./labels";
import { getMaxSafeDistance, isVerticalAngle, isHorizontalAngle } from "./utils";

export interface LineSegments {
  beforeText: number;
  afterText: number;
}

interface LineCalculationParams {
  angle: number;
  position: LabelPosition;
  labelTextWidth: number;
  viewportSize: { width: number; height: number };
}

/**
 * Calculate line segment distances for interrupted lines
 * Lines stop just before text, then continue after text with minimal gaps
 */
export const getLineSegments = ({
  angle,
  position,
  labelTextWidth,
  viewportSize,
}: LineCalculationParams): LineSegments => {
  const minViewportMargin = 32;
  const gapBeforeText = 3; // Very small gap (few pixels) before text
  const gapAfterText = 3; // Very small gap (few pixels) after text

  const halfTextWidth = labelTextWidth / 2;

  // Distance to start of text (label center - half text width - gap)
  const distanceToTextStart = position.distance - halfTextWidth - gapBeforeText;
  // Distance to end of text (label center + half text width + gap)
  const distanceToTextEnd = position.distance + halfTextWidth + gapAfterText;

  const maxSafeDistance = getMaxSafeDistance(
    angle,
    viewportSize.width,
    viewportSize.height,
    minViewportMargin
  );

  const isVertical = isVerticalAngle(angle);
  const isHorizontal = isHorizontalAngle(angle);

  // For center axis strokes, extend fully
  if (isVertical || isHorizontal) {
    const verticalBoost = isVertical ? 1.12 : 1.0;
    const maxLength = maxSafeDistance * 0.92 * verticalBoost;
    return {
      beforeText: Math.min(distanceToTextStart, maxLength),
      afterText: Math.min(distanceToTextEnd, maxLength),
    };
  }

  // For diagonal strokes
  return {
    beforeText: Math.min(distanceToTextStart, maxSafeDistance),
    afterText: Math.min(distanceToTextEnd, maxSafeDistance),
  };
};

/**
 * Calculate stroke start distance (from search bar center to stroke start)
 * Tight spacing: 20-24px from search bar edge for center gravity
 */
export const getStrokeStartDistance = (
  searchBarRadius: number,
  isSecondary = false
) => {
  const gapFromSearchBar = 22; // 20-24px range, using 22px
  const secondaryOffset = isSecondary ? 8 : 0; // Secondary strokes start closer
  return searchBarRadius + gapFromSearchBar - secondaryOffset;
};

/**
 * Calculate final distance for line extension after text
 */
export const getFinalLineDistance = (
  angle: number,
  viewportSize: { width: number; height: number },
  margin: number = 32
) => {
  const maxSafeDistance = getMaxSafeDistance(
    angle,
    viewportSize.width,
    viewportSize.height,
    margin
  );

  const isVertical = isVerticalAngle(angle);
  const isHorizontal = isHorizontalAngle(angle);

  if (isVertical || isHorizontal) {
    const verticalBoost = isVertical ? 1.12 : 1.0;
    return maxSafeDistance * 0.92 * verticalBoost;
  }

  return maxSafeDistance;
};


