import { LABEL_POSITIONS } from "./labels";
import { polarToCartesian } from "./utils";
import {
  getLineSegments,
  getStrokeStartDistance,
  getFinalLineDistance,
} from "./line-calculations";

interface RadialLinesProps {
  searchBarCenter: { x: number; y: number };
  searchBarRadius: number;
  viewportSize: { width: number; height: number };
  labelTextWidths: Record<number, number>;
}

export const RadialLines = ({
  searchBarCenter,
  searchBarRadius,
  viewportSize,
  labelTextWidths,
}: RadialLinesProps) => {
  if (
    searchBarCenter.x === 0 ||
    searchBarCenter.y === 0 ||
    searchBarRadius === 0 ||
    Object.keys(labelTextWidths).length === 0 ||
    viewportSize.width === 0
  ) {
    return null;
  }

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 1 }}
    >
      {LABEL_POSITIONS.map((position, index) => {
        const strokeStartDistance = getStrokeStartDistance(searchBarRadius, false);
        const segments = getLineSegments({
          angle: position.angle,
          position,
          labelTextWidth: labelTextWidths[index] || 100,
          viewportSize,
        });

        // Start point (from search bar)
        const strokeStart = polarToCartesian(
          position.angle,
          strokeStartDistance
        );
        const startX = searchBarCenter.x + strokeStart.x;
        const startY = searchBarCenter.y + strokeStart.y;

        // End point of first segment (just before text)
        const beforeTextEnd = polarToCartesian(
          position.angle,
          segments.beforeText
        );
        const beforeTextEndX = searchBarCenter.x + beforeTextEnd.x;
        const beforeTextEndY = searchBarCenter.y + beforeTextEnd.y;

        // Start point of second segment (just after text)
        const afterTextStart = polarToCartesian(
          position.angle,
          segments.afterText
        );
        const afterTextStartX = searchBarCenter.x + afterTextStart.x;
        const afterTextStartY = searchBarCenter.y + afterTextStart.y;

        // End point of second segment (extended)
        const finalDistance = getFinalLineDistance(
          position.angle,
          viewportSize
        );
        const afterTextEnd = polarToCartesian(position.angle, finalDistance);
        const afterTextEndX = searchBarCenter.x + afterTextEnd.x;
        const afterTextEndY = searchBarCenter.y + afterTextEnd.y;

        return (
          <g key={`line-${index}`}>
            {/* Line segment before text */}
            <line
              x1={startX}
              y1={startY}
              x2={beforeTextEndX}
              y2={beforeTextEndY}
              stroke="#FFF8E7"
              strokeWidth="1.5"
              strokeOpacity="1"
              strokeLinecap="round"
            />
            {/* Line segment after text */}
            <line
              x1={afterTextStartX}
              y1={afterTextStartY}
              x2={afterTextEndX}
              y2={afterTextEndY}
              stroke="#FFF8E7"
              strokeWidth="1.5"
              strokeOpacity="1"
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </svg>
  );
};
