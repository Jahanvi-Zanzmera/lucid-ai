import { useState, useCallback } from "react";

interface MergeState {
  mergedIndices: Set<number>;
  mergedGroups: Map<number, number[]>; // parent index -> [child indices]
  lastMergedIndex: number | null; // Track the last node that was merged
}

export const useMergeLogic = () => {
  const [mergeState, setMergeState] = useState<MergeState>({
    mergedIndices: new Set(),
    mergedGroups: new Map(),
    lastMergedIndex: null,
  });

  const checkProximity = useCallback(
    (
      pos1: { x: number; y: number },
      pos2: { x: number; y: number },
      threshold: number = 80
    ): boolean => {
      const dx = pos1.x - pos2.x;
      const dy = pos1.y - pos2.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      return distance < threshold;
    },
    []
  );

  const findMergeTarget = useCallback(
    (
      draggedIndex: number,
      draggedPos: { x: number; y: number },
      labelPositions: Map<number, { x: number; y: number }>
    ): number | null => {
      // Find the parent of the dragged node (if it's in a group)
      const getParentOf = (idx: number): number | null => {
        if (mergeState.mergedGroups.has(idx)) return idx;
        for (const [parent, children] of mergeState.mergedGroups.entries()) {
          if (children.includes(idx)) return parent;
        }
        return null;
      };

      const draggedParent = getParentOf(draggedIndex);
      
      for (const [index, position] of labelPositions.entries()) {
        // Skip if same node
        if (index === draggedIndex) continue;
        
        // Skip if already in the same group
        const targetParent = getParentOf(index);
        if (draggedParent !== null && draggedParent === targetParent) continue;

        if (checkProximity(draggedPos, position, 100)) { // 100px threshold for merging
          return index;
        }
      }
      return null;
    },
    [checkProximity, mergeState.mergedGroups]
  );

  const mergeLabels = useCallback(
    (index1: number, index2: number) => {
      setMergeState((prev) => {
        const newMergedIndices = new Set(prev.mergedIndices);
        newMergedIndices.add(index1);
        newMergedIndices.add(index2);

        const newMergedGroups = new Map(prev.mergedGroups);
        
        // Helper to find parent of an index
        const getParentOf = (idx: number): number | null => {
          if (newMergedGroups.has(idx)) return idx;
          for (const [parent, children] of newMergedGroups.entries()) {
            if (children.includes(idx)) return parent;
          }
          return null;
        };

        const parent1 = getParentOf(index1);
        const parent2 = getParentOf(index2);

        // Determine the final parent (prefer existing parent, or index1 if both are new)
        let finalParent: number;
        let nodesToAdd: number[] = [];

        if (parent1 !== null && parent2 !== null) {
          // Both are in groups - merge the groups
          // Keep parent1, merge parent2's group into it
          finalParent = parent1;
          const group2 = newMergedGroups.get(parent2)!;
          
          // Add parent2 and all its children to parent1's group
          nodesToAdd = [parent2, ...group2];
          // Remove parent2's group
          newMergedGroups.delete(parent2);
        } else if (parent1 !== null) {
          // index1 is in a group, add index2 to it
          finalParent = parent1;
          nodesToAdd = [index2];
        } else if (parent2 !== null) {
          // index2 is in a group, add index1 to it
          finalParent = parent2;
          nodesToAdd = [index1];
        } else {
          // Neither is in a group - create new group with index1 as parent
          finalParent = index1;
          nodesToAdd = [index2];
        }

        // Get or create the final parent's group
        if (!newMergedGroups.has(finalParent)) {
          newMergedGroups.set(finalParent, []);
        }

        const finalGroup = newMergedGroups.get(finalParent)!;
        
        // Determine which node was just merged (the one being added to the group)
        // If index1 is the parent and index2 is being added, index2 is last merged
        // If index2 is the parent and index1 is being added, index1 is last merged
        // If both are new, index2 is the last merged (child)
        let lastMerged: number | null = null;
        
        // Add all nodes that aren't already in the group
        nodesToAdd.forEach((node) => {
          if (node !== finalParent && !finalGroup.includes(node)) {
            finalGroup.push(node);
            newMergedIndices.add(node);
          }
        });

        // Determine last merged: whichever node is NOT the final parent
        // If finalParent is index1, then index2 was just merged
        // If finalParent is index2, then index1 was just merged
        // If both are new, index2 is the child (last merged)
        if (finalParent === index1) {
          lastMerged = index2;
        } else if (finalParent === index2) {
          lastMerged = index1;
        } else {
          // This shouldn't happen, but fallback
          lastMerged = index2;
        }

        return {
          mergedIndices: newMergedIndices,
          mergedGroups: newMergedGroups,
          lastMergedIndex: lastMerged,
        };
      });
    },
    []
  );

  const unmergeLabel = useCallback((index: number) => {
      setMergeState((prev) => {
        const newMergedIndices = new Set(prev.mergedIndices);
        newMergedIndices.delete(index);

        const newMergedGroups = new Map(prev.mergedGroups);
        for (const [parent, children] of newMergedGroups.entries()) {
          const filtered = children.filter((i) => i !== index);
          if (filtered.length === 0) {
            newMergedGroups.delete(parent);
          } else {
            newMergedGroups.set(parent, filtered);
          }
        }

        return {
          mergedIndices: newMergedIndices,
          mergedGroups: newMergedGroups,
          lastMergedIndex: prev.lastMergedIndex === index ? null : prev.lastMergedIndex,
        };
      });
  }, []);

  return {
    mergeState,
    findMergeTarget,
    mergeLabels,
    unmergeLabel,
  };
};

