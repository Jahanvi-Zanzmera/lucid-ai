import { useMemo } from "react";
import { polarToCartesian } from "./utils";
import {
  getLineSegments,
  getStrokeStartDistance,
  getFinalLineDistance,
} from "./line-calculations";

interface DynamicRadialLinesProps {
  searchBarCenter: { x: number; y: number };
  searchBarRadius: number;
  viewportSize: { width: number; height: number };
  labelTextWidths: Record<number, number>;
  draggedIndex: number | null;
  draggedPosition: { x: number; y: number };
  labelPositions: Map<number, { x: number; y: number }>;
  mergeProgress: number;
  mergedGroups: Map<number, number[]>;
  allLabelPositions: Array<{ label: string; angle: number; distance: number; isDashed: boolean; index: number }>;
}

export const DynamicRadialLines = ({
  searchBarCenter,
  searchBarRadius,
  viewportSize,
  labelTextWidths,
  draggedIndex,
  draggedPosition,
  labelPositions,
  mergeProgress,
  mergedGroups,
  allLabelPositions,
}: DynamicRadialLinesProps) => {
  // Check if a line is part of a merged group
  const getLineGroup = (index: number): { parent: number; children: number[] } | null => {
    for (const [parent, children] of mergedGroups.entries()) {
      if (parent === index || children.includes(index)) {
        return { parent, children };
      }
    }
    return null;
  };
  const lines = useMemo(() => {
    return allLabelPositions.map((position) => {
      const index = position.index;
      // Use dragged position if this label is being dragged
      const isDragged = draggedIndex === index;
      const labelPos = labelPositions.get(index);

      if (isDragged) {
        // Calculate relative position from search bar center
        const dx = draggedPosition.x - searchBarCenter.x;
        const dy = draggedPosition.y - searchBarCenter.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

        return {
          index,
          angle,
          distance,
          isDragged: true,
        };
      }

      // Use stored position or default
      if (labelPos) {
        const dx = labelPos.x - searchBarCenter.x;
        const dy = labelPos.y - searchBarCenter.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

        return {
          index,
          angle,
          distance,
          isDragged: false,
        };
      }

      // Default position
      return {
        index,
        angle: position.angle,
        distance: position.distance,
        isDragged: false,
      };
    });
  }, [
    draggedIndex,
    draggedPosition,
    labelPositions,
    searchBarCenter,
    allLabelPositions,
  ]);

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
      <defs>
        {/* Enhanced Gooey merge effect filter */}
        <filter id="gooey" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
        {/* Gooey filter for merging lines */}
        <filter id="gooey-merge" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 25 -10"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>

      {lines.map((line) => {
        const position = allLabelPositions.find(p => p.index === line.index);
        if (!position) return null;
        const strokeStartDistance = getStrokeStartDistance(searchBarRadius, false);
        const lineGroup = getLineGroup(line.index);
        const isMerged = lineGroup !== null;
        const isParent = lineGroup?.parent === line.index;
        
        // Calculate elastic tension based on distance from original position
        const originalDistance = position.distance;
        const currentDistance = line.distance;
        const stretchRatio = currentDistance / originalDistance;
        const tension = Math.min(stretchRatio, 2); // Cap at 2x
        
        // Thinner line when stretched, thicker if merged parent
        const baseStrokeWidth = isParent && isMerged ? 2.5 : 1.5;
        const strokeWidth = line.isDragged 
          ? Math.max(baseStrokeWidth / tension, 0.8) 
          : baseStrokeWidth;

        const segments = getLineSegments({
          angle: line.angle,
          position: { ...position, distance: line.distance },
          labelTextWidth: labelTextWidths[line.index] || 100,
          viewportSize,
        });

        // Start point (from search bar)
        const strokeStart = polarToCartesian(line.angle, strokeStartDistance);
        const startX = searchBarCenter.x + strokeStart.x;
        const startY = searchBarCenter.y + strokeStart.y;

        // End point of first segment (just before text)
        const beforeTextEnd = polarToCartesian(line.angle, segments.beforeText);
        const beforeTextEndX = searchBarCenter.x + beforeTextEnd.x;
        const beforeTextEndY = searchBarCenter.y + beforeTextEnd.y;

        // Start point of second segment (just after text)
        const afterTextStart = polarToCartesian(line.angle, segments.afterText);
        const afterTextStartX = searchBarCenter.x + afterTextStart.x;
        const afterTextStartY = searchBarCenter.y + afterTextStart.y;

        // End point of second segment (extended)
        const finalDistance = getFinalLineDistance(line.angle, viewportSize);
        const afterTextEnd = polarToCartesian(line.angle, finalDistance);
        const afterTextEndX = searchBarCenter.x + afterTextEnd.x;
        const afterTextEndY = searchBarCenter.y + afterTextEnd.y;

        // Calculate sag for Bezier curve (when dragged)
        const sagAmount = line.isDragged ? Math.min(tension * 15, 30) : 0;
        const midPointX = (startX + beforeTextEndX) / 2;
        const midPointY = (startY + beforeTextEndY) / 2;
        // Perpendicular offset for sag
        const angleRad = (line.angle * Math.PI) / 180;
        const perpAngle = angleRad + Math.PI / 2;
        const sagX = midPointX + Math.cos(perpAngle) * sagAmount;
        const sagY = midPointY + Math.sin(perpAngle) * sagAmount;

        // Apply gooey filter when merging
        const filterId = mergeProgress > 0 && line.isDragged ? "gooey-merge" : 
                        isMerged ? "gooey" : undefined;

        // Y-splitting for merged lines - render parent line with thick base
        if (isMerged && isParent) {
          // Calculate split point (where lines diverge near parent)
          const splitDistance = Math.min(line.distance * 0.85, line.distance - 30);
          const splitPoint = polarToCartesian(line.angle, splitDistance);
          const splitX = searchBarCenter.x + splitPoint.x;
          const splitY = searchBarCenter.y + splitPoint.y;

          // Thick base line from center to split point
          const baseSagX = (startX + splitX) / 2;
          const baseSagY = (startY + splitY) / 2;
          const baseSagAmount = line.isDragged ? Math.min(tension * 10, 20) : 0;
          const perpAngle = angleRad + Math.PI / 2;
          const baseSagOffsetX = baseSagX + Math.cos(perpAngle) * baseSagAmount;
          const baseSagOffsetY = baseSagY + Math.sin(perpAngle) * baseSagAmount;

          return (
            <g key={`line-group-${line.index}`} filter={filterId}>
              {/* Thick base line from center to split point */}
              {line.isDragged && baseSagAmount > 0 ? (
                <path
                  d={`M ${startX} ${startY} Q ${baseSagOffsetX} ${baseSagOffsetY} ${splitX} ${splitY}`}
                  stroke="#FFF8E7"
                  strokeWidth={strokeWidth * 1.8}
                  fill="none"
                  strokeLinecap="round"
                  strokeOpacity={1}
                />
              ) : (
                <line
                  x1={startX}
                  y1={startY}
                  x2={splitX}
                  y2={splitY}
                  stroke="#FFF8E7"
                  strokeWidth={strokeWidth * 1.8}
                  strokeLinecap="round"
                  strokeOpacity={1}
                />
              )}
              {/* Thin line from split point to parent label */}
              <line
                x1={splitX}
                y1={splitY}
                x2={beforeTextEndX}
                y2={beforeTextEndY}
                stroke="#FFF8E7"
                strokeWidth={strokeWidth * 0.7}
                strokeOpacity={0.8}
                strokeLinecap="round"
              />
              {/* Line segment after text */}
              <line
                x1={afterTextStartX}
                y1={afterTextStartY}
                x2={afterTextEndX}
                y2={afterTextEndY}
                stroke="#FFF8E7"
                strokeWidth={strokeWidth * 0.7}
                strokeOpacity={0.8}
                strokeLinecap="round"
              />
            </g>
          );
        }

        // Standard Bezier curve for dragged lines, straight for static
        const useBezier = line.isDragged && sagAmount > 0;

        return (
          <g key={`line-${line.index}`} filter={filterId}>
            {/* Line segment before text - Bezier when dragged */}
            {useBezier ? (
              <path
                d={`M ${startX} ${startY} Q ${sagX} ${sagY} ${beforeTextEndX} ${beforeTextEndY}`}
                stroke="#FFF8E7"
                strokeWidth={strokeWidth}
                fill="none"
                strokeOpacity={line.isDragged ? 0.9 : 1}
                strokeLinecap="round"
              />
            ) : (
              <line
                x1={startX}
                y1={startY}
                x2={beforeTextEndX}
                y2={beforeTextEndY}
                stroke="#FFF8E7"
                strokeWidth={strokeWidth}
                strokeOpacity={line.isDragged ? 0.9 : 1}
                strokeLinecap="round"
              />
            )}
            {/* Line segment after text */}
            <line
              x1={afterTextStartX}
              y1={afterTextStartY}
              x2={afterTextEndX}
              y2={afterTextEndY}
              stroke="#FFF8E7"
              strokeWidth={strokeWidth}
              strokeOpacity={line.isDragged ? 0.9 : 1}
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </svg>
  );
};


