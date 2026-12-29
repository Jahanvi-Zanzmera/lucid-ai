import { useState, useEffect } from "react";
import Image from "next/image";
import { LABEL_POSITIONS } from "./labels";
import { LABEL_IMAGES } from "./label-images";
import { polarToCartesian } from "./utils";

interface DraggableCategoryLabelsProps {
  searchBarCenter: { x: number; y: number };
  labelRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  draggedIndex: number | null;
  draggedPosition: { x: number; y: number };
  isHoveringCenter: boolean;
  mergeProgress: number;
  onMouseDown: (index: number, x: number, y: number) => void;
  onTouchStart: (index: number, x: number, y: number) => void;
  visibleIndices: Set<number>;
  labelPositions: Map<number, { x: number; y: number }>;
  mergedGroups: Map<number, number[]>;
  mergeTargetIndex?: number | null;
  lastMergedIndex?: number | null;
  allLabelPositions: Array<{ label: string; angle: number; distance: number; isDashed: boolean; index: number }>;
}

export const DraggableCategoryLabels = ({
  searchBarCenter,
  labelRefs,
  draggedIndex,
  draggedPosition,
  isHoveringCenter,
  mergeProgress,
  onMouseDown,
  onTouchStart,
  visibleIndices,
  labelPositions,
  mergedGroups,
  mergeTargetIndex = null,
  lastMergedIndex = null,
  allLabelPositions,
}: DraggableCategoryLabelsProps) => {
  const [animationTime, setAnimationTime] = useState(0);

  // Animation loop for orbital rotation
  useEffect(() => {
    const startTime = Date.now();
    const animate = () => {
      setAnimationTime((Date.now() - startTime) / 1000); // Time in seconds
      requestAnimationFrame(animate);
    };
    const frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, []);

  // Get group for an index (returns parent and children)
  const getGroupForIndex = (index: number): { parent: number; children: number[] } | null => {
    for (const [parent, children] of mergedGroups.entries()) {
      if (parent === index) {
        return { parent, children };
      }
      if (children.includes(index)) {
        return { parent, children };
      }
    }
    return null;
  };

  // Calculate orbital position for child nodes
  const getOrbitalPosition = (
    parentPos: { x: number; y: number },
    childIndex: number,
    totalChildren: number,
    time: number
  ): { x: number; y: number } => {
    const baseRadius = 50;
    const angleStep = (360 / totalChildren) * (Math.PI / 180);
    const baseAngle = childIndex * angleStep;
    const rotationSpeed = 0.5; // radians per second
    const currentAngle = baseAngle + (time * rotationSpeed);

    return {
      x: parentPos.x + Math.cos(currentAngle) * baseRadius,
      y: parentPos.y + Math.sin(currentAngle) * baseRadius,
    };
  };

  if (searchBarCenter.x === 0 || searchBarCenter.y === 0) {
    return null;
  }

  return (
    <>
      {/* Floating cursor orb */}
      {draggedIndex !== null && (
        <div
          className="absolute pointer-events-none transition-all duration-150"
          style={{
            left: `${draggedPosition.x}px`,
            top: `${draggedPosition.y}px`,
            transform: "translate(-50%, -50%)",
            zIndex: 10,
          }}
        >
          <div
            className="w-3 h-3 rounded-full bg-[#FFF8E7] shadow-lg"
            style={{
              opacity: isHoveringCenter ? 0.8 : 0.6,
              transform: `scale(${isHoveringCenter ? 1.3 : 1})`,
              transition: "all 0.2s ease-out",
            }}
          />
        </div>
      )}

      {allLabelPositions.map((position) => {
        const index = position.index;
        if (!visibleIndices.has(index)) return null;

        const group = getGroupForIndex(index);
        const isParent = group?.parent === index;
        const isChild = group && group.parent !== index;
        
        // Hide children - they're merged into parent and shown as images
        if (isChild) return null;
        
        // Get position
        let storedPos = labelPositions.get(index);
        
        // Fallback to default position if not set
        if (!storedPos) {
          const { x, y } = polarToCartesian(position.angle, position.distance);
          storedPos = {
            x: searchBarCenter.x + x,
            y: searchBarCenter.y + y,
          };
        }

        const isDragged = draggedIndex === index || (group && draggedIndex === group.parent);
        const displayPos = isDragged ? draggedPosition : storedPos;

        const isWhimsical = position.label === "WHIMSICAL";
        const isMerging = mergeProgress > 0 && isDragged;
        const isMergeTarget = mergeTargetIndex === index;
        
        // Show image only if this is a merged parent and we have a last merged index
        const showImages = isParent && group && group.children.length > 0 && lastMergedIndex !== null;
        
        // Get the last merged node's label for image display
        const getLastMergedLabel = (): string | null => {
          if (!showImages || lastMergedIndex === null) return null;
          
          // Check if last merged is the parent
          if (lastMergedIndex === index) {
            return position.label;
          }
          
          // Check if last merged is a child in this group
          if (group.children.includes(lastMergedIndex)) {
            const lastMergedPos = allLabelPositions.find(p => p.index === lastMergedIndex);
            return lastMergedPos?.label || null;
          }
          
          return null;
        };

        const lastMergedLabel = getLastMergedLabel();

        return (
          <div
            key={index}
            ref={(el) => {
              labelRefs.current[index] = el;
            }}
            className={`absolute uppercase text-sm font-sans font-bold tracking-wide whitespace-nowrap cursor-grab active:cursor-grabbing select-none transition-all duration-200 ${
              isMergeTarget ? "animate-pulse" : ""
            }`}
            style={{
              left: `${displayPos.x}px`,
              top: `${displayPos.y}px`,
              transform: `translate(-50%, -50%) scale(${
                isMerging ? 1 + mergeProgress * 0.2 : isParent ? 1.15 : 1
              })`,
              zIndex: isDragged ? 5 : isParent ? 4 : 2,
              color: isHoveringCenter && isDragged ? "#FFD700" : isParent && !showImages ? "#FFD700" : "#FFF8E7",
              fontSize: isParent && !showImages ? "1rem" : "0.875rem",
              padding: isParent ? (showImages ? "12px" : "8px 12px") : "0",
              backgroundColor: isParent ? (showImages ? "rgba(255, 215, 0, 0.15)" : "rgba(255, 215, 0, 0.1)") : "transparent",
              borderRadius: isParent ? "12px" : "0",
              border: isParent ? "2px solid rgba(255, 215, 0, 0.4)" : "none",
              filter: isMerging
                ? `blur(${mergeProgress * 2}px)`
                : isDragged
                ? "drop-shadow(0 0 8px rgba(255, 248, 231, 0.5))"
                : isParent
                ? "drop-shadow(0 0 6px rgba(255, 215, 0, 0.8))"
                : isMergeTarget
                ? "drop-shadow(0 0 10px rgba(255, 215, 0, 0.9))"
                : "none",
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              const rect = e.currentTarget.getBoundingClientRect();
              const x = rect.left + rect.width / 2;
              const y = rect.top + rect.height / 2;
              onMouseDown(index, x, y);
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              const touch = e.touches[0];
              onTouchStart(index, touch.clientX, touch.clientY);
            }}
          >
            {showImages && lastMergedLabel ? (
              // Display only the last merged node's image
              <div className="relative">
                <div
                  className="rounded-lg overflow-hidden"
                  style={{
                    width: "80px",
                    height: "80px",
                    border: "2px solid rgba(255, 215, 0, 0.5)",
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
                  }}
                >
                  <Image
                    src={LABEL_IMAGES[lastMergedLabel]}
                    alt={lastMergedLabel}
                    width={80}
                    height={80}
                    className="w-full h-full object-cover"
                    unoptimized
                  />
                  {/* Label overlay on hover */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-white text-xs font-bold uppercase px-2 text-center">
                      {lastMergedLabel}
                    </span>
                  </div>
                </div>
                {/* Count badge */}
                {group && group.children.length > 0 && (
                  <div className="absolute -top-2 -right-2 bg-[#ff6b35] text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-lg">
                    {group.children.length + 1}
                  </div>
                )}
              </div>
            ) : (
              // Display text for unmerged nodes
              <>
                {position.label}
                {/* Yellow triangle below WHIMSICAL */}
                {isWhimsical && (
              <div
                className="absolute left-1/2 top-full mt-2"
                style={{
                  transform: "translateX(-50%)",
                }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 0L12 12H0L6 0Z" fill="#FFD700" />
                </svg>
              </div>
                )}
              </>
            )}
            {/* Merge pulse effect */}
            {isMerging && (
              <div
                className="absolute inset-0 rounded-full bg-[#FFF8E7] opacity-30 animate-ping"
                style={{
                  transform: "scale(2)",
                }}
              />
            )}
          </div>
        );
      })}

      {/* Render orbital children as small satellite orbs */}
      {Array.from(mergedGroups.entries()).map(([parentIndex, children]) => {
        if (!visibleIndices.has(parentIndex)) return null;
        
        const parentPos = labelPositions.get(parentIndex);
        if (!parentPos) {
          // Fallback to default position
          const position = LABEL_POSITIONS[parentIndex];
          if (!position) return null;
          const { x, y } = polarToCartesian(position.angle, position.distance);
          const defaultParentPos = {
            x: searchBarCenter.x + x,
            y: searchBarCenter.y + y,
          };
          return children.map((childIndex, childIdx) => {
            const childLabel = LABEL_POSITIONS[childIndex]?.label;
            if (!childLabel) return null;

            const orbitalPos = getOrbitalPosition(
              defaultParentPos,
              childIdx,
              children.length,
              animationTime
            );

            return (
              <div
                key={`orbital-${childIndex}`}
                className="absolute pointer-events-none"
                style={{
                  left: `${orbitalPos.x}px`,
                  top: `${orbitalPos.y}px`,
                  transform: "translate(-50%, -50%)",
                  zIndex: 3,
                }}
              >
                <div
                  className="w-8 h-8 rounded-full bg-[#FFD700] border-2 border-[#FFF8E7] flex items-center justify-center shadow-lg"
                  style={{
                    opacity: 0.8,
                    animation: "pulse 2s ease-in-out infinite",
                  }}
                >
                  <span className="text-[8px] font-bold text-[#ff6b35] uppercase">
                    {childLabel.charAt(0)}
                  </span>
                </div>
              </div>
            );
          });
        }

        return children.map((childIndex, childIdx) => {
          const childLabel = LABEL_POSITIONS[childIndex]?.label;
          if (!childLabel) return null;

          const orbitalPos = getOrbitalPosition(
            parentPos,
            childIdx,
            children.length,
            animationTime
          );

          return (
            <div
              key={`orbital-${childIndex}`}
              className="absolute pointer-events-none"
              style={{
                left: `${orbitalPos.x}px`,
                top: `${orbitalPos.y}px`,
                transform: "translate(-50%, -50%)",
                zIndex: 3,
              }}
            >
              {/* Small satellite orb */}
              <div
                className="w-8 h-8 rounded-full bg-[#FFD700] border-2 border-[#FFF8E7] flex items-center justify-center shadow-lg"
                style={{
                  opacity: 0.8,
                  animation: "pulse 2s ease-in-out infinite",
                }}
              >
                <span className="text-[8px] font-bold text-[#ff6b35] uppercase">
                  {childLabel.charAt(0)}
                </span>
              </div>
            </div>
          );
        });
      })}
    </>
  );
};

