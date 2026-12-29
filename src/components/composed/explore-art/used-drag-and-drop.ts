import { useState, useCallback } from "react";
import { LABEL_POSITIONS } from "./labels";
import { useMagneticPull } from "./use-magnetic-pull";

interface DragState {
  draggedIndex: number | null;
  draggedPosition: { x: number; y: number };
  isDragging: boolean;
  isHoveringCenter: boolean;
  mergeProgress: number;
}

interface UseDragAndDropParams {
  containerRef: React.RefObject<HTMLDivElement | null>;
  searchBarCenter: { x: number; y: number };
  searchBarRadius: number;
  onMerge?: (index: number, label: string) => void; // Optional - only for center merge
  onPositionUpdate?: (index: number, position: { x: number; y: number }) => void;
  mergedGroups?: Map<number, number[]>;
  labelPositions?: Map<number, { x: number; y: number }>;
  mergeTargetIndex?: number | null;
}

export const useDragAndDrop = ({
  containerRef,
  searchBarCenter,
  searchBarRadius,
  onMerge,
  onPositionUpdate,
  mergedGroups = new Map(),
  labelPositions = new Map(),
  mergeTargetIndex = null,
}: UseDragAndDropParams) => {
  const { calculateMagneticPull } = useMagneticPull();
  const [dragState, setDragState] = useState<DragState>({
    draggedIndex: null,
    draggedPosition: { x: 0, y: 0 },
    isDragging: false,
    isHoveringCenter: false,
    mergeProgress: 0,
  });


  const getMousePos = useCallback(
    (e: MouseEvent | TouchEvent): { x: number; y: number } => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      if (!containerRef.current) return { x: 0, y: 0 };

      const rect = containerRef.current.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    },
    [containerRef]
  );

  const checkCenterProximity = useCallback(
    (x: number, y: number): boolean => {
      const dx = x - searchBarCenter.x;
      const dy = y - searchBarCenter.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      return distance < searchBarRadius + 50; // 50px threshold
    },
    [searchBarCenter, searchBarRadius]
  );

  const handleMouseDown = useCallback(
    (index: number, initialX: number, initialY: number) => {
      let currentState: DragState | null = null;

      // Get all indices in the group (if merged)
      const getGroupIndices = (idx: number): number[] => {
        const group: number[] = [idx];
        for (const [parent, children] of mergedGroups.entries()) {
          if (parent === idx || children.includes(idx)) {
            group.push(parent, ...children);
            break;
          }
        }
        return [...new Set(group)];
      };

      const groupIndices = getGroupIndices(index);
      
      // Store initial positions for all group members
      const initialPositions = new Map<number, { x: number; y: number }>();
      groupIndices.forEach((idx) => {
        const storedPos = labelPositions.get(idx);
        if (storedPos) {
          initialPositions.set(idx, storedPos);
        } else {
          initialPositions.set(idx, { x: initialX, y: initialY });
        }
      });

      const handleMouseMove = (e: MouseEvent) => {
        let pos = getMousePos(e);
        const isNearCenter = checkCenterProximity(pos.x, pos.y);

        // Apply magnetic pull if near merge target
        if (mergeTargetIndex !== null) {
          const targetPos = labelPositions.get(mergeTargetIndex);
          if (targetPos) {
            const magneticResult = calculateMagneticPull({
              draggedPos: pos,
              targetPos: targetPos,
              threshold: 100,
              pullRange: 150,
            });
            pos = { x: magneticResult.x, y: magneticResult.y };
          }
        }

        // Calculate offset from initial position of dragged index
        const draggedInitialPos = initialPositions.get(index) || { x: initialX, y: initialY };
        const offsetX = pos.x - draggedInitialPos.x;
        const offsetY = pos.y - draggedInitialPos.y;

        // Update all positions in group
        groupIndices.forEach((idx) => {
          const initialPos = initialPositions.get(idx) || { x: initialX, y: initialY };
          const newPos = {
            x: initialPos.x + offsetX,
            y: initialPos.y + offsetY,
          };
          if (onPositionUpdate) {
            onPositionUpdate(idx, newPos);
          }
        });

        currentState = {
          draggedIndex: index,
          draggedPosition: pos,
          isDragging: true,
          isHoveringCenter: isNearCenter,
          mergeProgress: isNearCenter ? 1 : 0,
        };

        setDragState(currentState);
      };

      const handleMouseUp = () => {
        if (currentState?.isHoveringCenter && currentState.draggedIndex !== null && onMerge) {
          // Trigger center merge (add to search)
          onMerge(currentState.draggedIndex, LABEL_POSITIONS[currentState.draggedIndex].label);
        }

        // Position is already persisted via onPositionUpdate during drag
        setDragState({
          draggedIndex: null,
          draggedPosition: { x: 0, y: 0 },
          isDragging: false,
          isHoveringCenter: false,
          mergeProgress: 0,
        });

        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [getMousePos, checkCenterProximity, onMerge, onPositionUpdate, mergedGroups, labelPositions, mergeTargetIndex, calculateMagneticPull]
  );

  const handleTouchStart = useCallback(
    (index: number, initialX: number, initialY: number) => {
      let currentState: DragState | null = null;

      // Get all indices in the group (if merged)
      const getGroupIndices = (idx: number): number[] => {
        const group: number[] = [idx];
        for (const [parent, children] of mergedGroups.entries()) {
          if (parent === idx || children.includes(idx)) {
            group.push(parent, ...children);
            break;
          }
        }
        return [...new Set(group)];
      };

      const groupIndices = getGroupIndices(index);
      
      // Store initial positions for all group members
      const initialPositions = new Map<number, { x: number; y: number }>();
      groupIndices.forEach((idx) => {
        const storedPos = labelPositions.get(idx);
        if (storedPos) {
          initialPositions.set(idx, storedPos);
        } else {
          initialPositions.set(idx, { x: initialX, y: initialY });
        }
      });

      const handleTouchMove = (e: TouchEvent) => {
        e.preventDefault();
        let pos = getMousePos(e);
        const isNearCenter = checkCenterProximity(pos.x, pos.y);

        // Apply magnetic pull if near merge target
        if (mergeTargetIndex !== null) {
          const targetPos = labelPositions.get(mergeTargetIndex);
          if (targetPos) {
            const magneticResult = calculateMagneticPull({
              draggedPos: pos,
              targetPos: targetPos,
              threshold: 100,
              pullRange: 150,
            });
            pos = { x: magneticResult.x, y: magneticResult.y };
          }
        }

        // Calculate offset from initial position of dragged index
        const draggedInitialPos = initialPositions.get(index) || { x: initialX, y: initialY };
        const offsetX = pos.x - draggedInitialPos.x;
        const offsetY = pos.y - draggedInitialPos.y;

        // Update all positions in group
        groupIndices.forEach((idx) => {
          const initialPos = initialPositions.get(idx) || { x: initialX, y: initialY };
          const newPos = {
            x: initialPos.x + offsetX,
            y: initialPos.y + offsetY,
          };
          if (onPositionUpdate) {
            onPositionUpdate(idx, newPos);
          }
        });

        currentState = {
          draggedIndex: index,
          draggedPosition: pos,
          isDragging: true,
          isHoveringCenter: isNearCenter,
          mergeProgress: isNearCenter ? 1 : 0,
        };

        setDragState(currentState);
      };

      const handleTouchEnd = () => {
        if (currentState?.isHoveringCenter && currentState.draggedIndex !== null && onMerge) {
          // Trigger center merge (add to search)
          onMerge(currentState.draggedIndex, LABEL_POSITIONS[currentState.draggedIndex].label);
        }

        // Position is already persisted via onPositionUpdate during drag
        setDragState({
          draggedIndex: null,
          draggedPosition: { x: 0, y: 0 },
          isDragging: false,
          isHoveringCenter: false,
          mergeProgress: 0,
        });

        document.removeEventListener("touchmove", handleTouchMove);
        document.removeEventListener("touchend", handleTouchEnd);
      };

      document.addEventListener("touchmove", handleTouchMove, { passive: false });
      document.addEventListener("touchend", handleTouchEnd);
    },
    [getMousePos, checkCenterProximity, onMerge, onPositionUpdate, mergedGroups, labelPositions, mergeTargetIndex, calculateMagneticPull]
  );

  return {
    ...dragState,
    handleMouseDown,
    handleTouchStart,
  };
};

