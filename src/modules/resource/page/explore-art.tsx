"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";
import { X } from "lucide-react";
import styles from "./ExploreArt.module.css";
import { LABEL_IMAGES } from "../../../components/composed/explore-art/label-images";

// Category mapping for style filters (can be customized)
const categoryToStyleMap: Record<string, string> = {
  "PHOTO REALISTIC": "realistic",
  "CINEMATIC": "realistic",
  "NATURAL": "realistic",
  "RETRO": "realistic",
  "FUTURISTIC": "realistic",
  "WHIMSICAL": "realistic",
  "POP ART": "pop-art",
  "DREAMSCAPE": "realistic",
};

// Art style categories in a radial pattern
const categories = [
  { name: "PHOTO REALISTIC", positionClass: styles.categoryPhotoRealistic, x: 25, y: 15 },
  { name: "CINEMATIC", positionClass: styles.categoryCinematic, x: 75, y: 15 },
  { name: "NATURAL", positionClass: styles.categoryNatural, x: 50, y: 10 },
  { name: "RETRO", positionClass: styles.categoryRetro, x: 10, y: 50 },
  { name: "FUTURISTIC", positionClass: styles.categoryFuturistic, x: 90, y: 50 },
  { name: "WHIMSICAL", positionClass: styles.categoryWhimsical, x: 50, y: 80 },
  { name: "POP ART", positionClass: styles.categoryPopArt, x: 25, y: 85 },
  { name: "DREAMSCAPE", positionClass: styles.categoryDreamscape, x: 75, y: 85 },
];

// Custom node interface
interface CustomNode {
  id: string;
  name: string;
  x: number;
  y: number;
}

// Optional: Artwork type for previews (if API is available)
interface Artwork {
  id: string;
  title?: string;
  assets?: Array<{ url: string }>;
  primaryAssetIndex?: number;
}

interface ExploreArtProps {
  // Optional callbacks for API integration
  onCategoryClick?: (categoryName: string, styleValue: string) => void;
  onNavigateToDashboard?: (query: string | string[]) => void;
  fetchCategoryArtworks?: (categoryName: string, styleValue: string) => Promise<Artwork[]>;
  // Optional user role for navigation
  userRole?: "admin" | "artist" | "buyer";
}

// Node group structure for merged nodes
interface NodeGroup {
  parentIndex: number;
  children: number[];
  lastMergedLabel: string;
}

// Node state for animations
interface NodeState {
  x: number;
  y: number;
  isDragging: boolean;
  mergeProgress: number;
  orbitalAngle?: number;
}

export default function ExploreArt({
  onCategoryClick,
  onNavigateToDashboard,
  fetchCategoryArtworks,
  userRole = "buyer",
}: ExploreArtProps) {
  const [searchValue, setSearchValue] = useState("");
  const [searchTags, setSearchTags] = useState<string[]>([]);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [previewArtworks, setPreviewArtworks] = useState<Artwork[]>([]);
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState<number | null>(null);
  const [tappedLabelIndices, setTappedLabelIndices] = useState<Set<number>>(new Set());
  const [refsReady, setRefsReady] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const categoryRefs = useRef<(HTMLDivElement | null)[]>([]);
  const router = useRouter();
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Animation states
  const [customPositions, setCustomPositions] = useState<Map<number, { x: number; y: number }>>(new Map());
  const [nodeGroups, setNodeGroups] = useState<Map<number, NodeGroup>>(new Map());
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const [nodeStates, setNodeStates] = useState<Map<number, NodeState>>(new Map());
  const [customNodes, setCustomNodes] = useState<CustomNode[]>([]);
  const customNodeIdCounter = useRef<number>(0);
  const MERGE_DISTANCE = 100; // pixels
  const MAGNETIC_DISTANCE = 150; // pixels
  const ORBITAL_RADIUS = 50; // pixels
  const COLLISION_DISTANCE = 120; // pixels - minimum distance to keep text legible
  const COLLISION_PUSH_STRENGTH = 0.15; // how strongly nodes push each other away

  // Get node name by index (category or custom)
  const getNodeName = useCallback((index: number): string => {
    if (index < categories.length) {
      return categories[index].name;
    } else {
      const customNode = customNodes[index - categories.length];
      return customNode?.name || '';
    }
  }, [customNodes]);

  // Get all nodes (categories + custom nodes)
  const getAllNodes = useCallback((): Array<{ name: string; x: number; y: number; index: number; isCustom: boolean }> => {
    const allNodes = categories.map((cat, idx) => ({
      name: cat.name,
      x: cat.x,
      y: cat.y,
      index: idx,
      isCustom: false,
    }));
    
    customNodes.forEach((customNode, idx) => {
      allNodes.push({
        name: customNode.name,
        x: customNode.x,
        y: customNode.y,
        index: categories.length + idx,
        isCustom: true,
      });
    });
    
    return allNodes;
  }, [customNodes]);

  // Get effective position for a node (custom or default)
  const getNodePosition = useCallback((index: number, isCustom: boolean = false): { x: number; y: number } => {
    const customPos = customPositions.get(index);
    if (customPos) return customPos;
    
    if (isCustom) {
      const customNode = customNodes[index - categories.length];
      if (customNode) return { x: customNode.x, y: customNode.y };
    } else {
      const category = categories[index];
      if (category) return { x: category.x, y: category.y };
    }
    
    return { x: 50, y: 50 }; // fallback
  }, [customPositions, customNodes]);

  // Get pixel position from percentage
  const getPixelPosition = useCallback((percentX: number, percentY: number): { x: number; y: number } => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: (percentX / 100) * rect.width,
      y: (percentY / 100) * rect.height,
    };
  }, []);

  // Get percentage position from pixel
  const getPercentPosition = useCallback((pixelX: number, pixelY: number): { x: number; y: number } => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: ((pixelX - rect.left) / rect.width) * 100,
      y: ((pixelY - rect.top) / rect.height) * 100,
    };
  }, []);

  // Calculate distance between two nodes in pixels
  const getNodeDistance = useCallback((index1: number, index2: number): number => {
    const isCustom1 = index1 >= categories.length;
    const isCustom2 = index2 >= categories.length;
    const pos1 = getNodePosition(index1, isCustom1);
    const pos2 = getNodePosition(index2, isCustom2);
    const pixel1 = getPixelPosition(pos1.x, pos1.y);
    const pixel2 = getPixelPosition(pos2.x, pos2.y);
    const dx = pixel2.x - pixel1.x;
    const dy = pixel2.y - pixel1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }, [getNodePosition, getPixelPosition]);

  // Find parent group for a node
  const findParentGroup = useCallback((index: number): number | null => {
    for (const [parentIndex, group] of nodeGroups.entries()) {
      if (parentIndex === index || group.children.includes(index)) {
        return parentIndex;
      }
    }
    return null;
  }, [nodeGroups]);

  // Get all nodes in a group (parent + children)
  const getGroupNodes = useCallback((parentIndex: number): number[] => {
    const group = nodeGroups.get(parentIndex);
    if (!group) return [parentIndex];
    return [parentIndex, ...group.children];
  }, [nodeGroups]);

  // Check if refs are ready and update state to trigger re-render
  useEffect(() => {
    const checkRefs = () => {
      if (searchInputRef.current && containerRef.current) {
        setRefsReady(true);
      }
    };
    
    // Check immediately
    checkRefs();
    
    // Also check after a short delay in case refs aren't ready yet
    const timer = setTimeout(checkRefs, 0);
    
    return () => clearTimeout(timer);
  }, []);

  // Recalculate on window resize
  // Note: Line calculations are done inline in JSX for real-time updates
  // This resize handler triggers a re-render when window resizes, which causes
  // the inline calculations in JSX to recalculate with new dimensions
  useEffect(() => {
    const handleResize = () => {
      // Force a re-render by updating a state or just let React handle it
      // The inline calculations in JSX will automatically use the new dimensions
      if (!searchInputRef.current || !containerRef.current) return;
      // Trigger re-render - React will recalculate lines with new dimensions
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Navigate to dashboard with swipe-up transition
  const navigateToDashboard = useCallback((query?: string | string[]) => {
    if (onNavigateToDashboard) {
      onNavigateToDashboard(query || searchTags);
      return;
    }

    // Default navigation behavior
    const dashboardPath = `/${userRole}/dashboard`;

    let url = dashboardPath;
    if (query) {
      if (Array.isArray(query)) {
        const categoriesParam = query.map(cat => cat.trim()).filter(Boolean).join(',');
        url = `${dashboardPath}?categories=${encodeURIComponent(categoriesParam)}`;
      } else {
        url = `${dashboardPath}?q=${encodeURIComponent(query)}`;
      }
    }

    setIsTransitioning(true);

    setTimeout(() => {
      router.push(url);
    }, 300);
  }, [onNavigateToDashboard, userRole, router, searchTags]);

  // Handle search input change
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = null;
    }
  }, []);

  // Handle tag removal
  const removeTag = useCallback((indexToRemove: number) => {
    setSearchTags(prev => prev.filter((_, index) => index !== indexToRemove));
  }, []);

  // Handle search input key press
  // Calculate radial position for new custom node
  const calculateCustomNodePosition = useCallback((): { x: number; y: number } => {
    if (!containerRef.current || !searchInputRef.current) {
      return { x: 50, y: 50 };
    }
    
    // Use fixed center point (50%, 50%) for stability
    const centerXPercent = 50;
    const centerYPercent = 50;
    
    // Get all existing nodes to find a good position
    const allNodes = getAllNodes();
    const existingAngles = allNodes.map(node => {
      const dx = node.x - centerXPercent;
      const dy = node.y - centerYPercent;
      return Math.atan2(dy, dx);
    }).sort((a, b) => a - b);
    
    // Find the largest gap between nodes
    let maxGap = 0;
    let gapStartAngle = 0;
    
    for (let i = 0; i < existingAngles.length; i++) {
      const nextAngle = existingAngles[(i + 1) % existingAngles.length];
      const currentAngle = existingAngles[i];
      let gap = nextAngle - currentAngle;
      if (gap < 0) gap += Math.PI * 2;
      
      if (gap > maxGap) {
        maxGap = gap;
        gapStartAngle = currentAngle;
      }
    }
    
    // Position new node in the middle of the largest gap
    const newAngle = gapStartAngle + maxGap / 2;
    const radius = 35; // Distance from center
    const x = centerXPercent + Math.cos(newAngle) * radius;
    const y = centerYPercent + Math.sin(newAngle) * radius;
    
    // Clamp to valid range
    return {
      x: Math.max(10, Math.min(90, x)),
      y: Math.max(10, Math.min(90, y)),
    };
  }, [getAllNodes]);

  const handleSearchKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    // Space key - create tag from current input (custom node creation removed)
    if (e.key === " " && searchValue.trim()) {
      e.preventDefault();
      const newTag = searchValue.trim();
      if (newTag && !searchTags.includes(newTag)) {
        setSearchTags(prev => [...prev, newTag]);

      }
      setSearchValue("");
      return;
    }

    // Enter key - navigate with all tags + current input
    if (e.key === "Enter") {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      const allSearchTerms = [...searchTags];
      if (searchValue.trim()) {
        allSearchTerms.push(searchValue.trim());
      }

      if (allSearchTerms.length > 0) {
        navigateToDashboard(allSearchTerms);
      }
      return;
    }

    // Backspace key - remove last tag if input is empty
    if (e.key === "Backspace" && !searchValue && searchTags.length > 0) {
      e.preventDefault();
      setSearchTags(prev => prev.slice(0, -1));
    }
  }, [searchValue, searchTags, navigateToDashboard]);

  // Handle input click
  const handleInputClick = useCallback((e: React.MouseEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = null;
    }
  }, []);

  // Handle label click
  const handleLabelClick = useCallback(() => {
    navigateToDashboard();
  }, [navigateToDashboard]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Fetch artworks for category preview
  const fetchCategoryArtworksHandler = useCallback(async (categoryName: string, categoryIndex: number) => {
    const styleValue = categoryToStyleMap[categoryName];
    if (!styleValue) return;

    setSelectedCategoryIndex(categoryIndex);

    if (fetchCategoryArtworks) {
      try {
        const artworks = await fetchCategoryArtworks(categoryName, styleValue);
        setPreviewArtworks(artworks || []);
      } catch (err) {
        console.error('Error fetching category artworks:', err);
        setPreviewArtworks([]);
      }
    } else if (onCategoryClick) {
      onCategoryClick(categoryName, styleValue);
    }
  }, [fetchCategoryArtworks, onCategoryClick]);

  // Handle category click
  const handleCategoryClick = useCallback((categoryName: string, index: number) => {
    // Toggle tapped label - add to set if not present, remove if already present
    setTappedLabelIndices(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
    fetchCategoryArtworksHandler(categoryName, index);
  }, [fetchCategoryArtworksHandler]);

  // Handle SVG icon click for WHIMSICAL category
  const handleWhimsicalIconClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering category click
    // Navigate to dashboard or another page
    navigateToDashboard();
  }, [navigateToDashboard]);

  // Handle mouse/touch start
  const handlePointerStart = useCallback((e: React.MouseEvent | React.TouchEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    if (!containerRef.current) return;
    
    // Ensure ref array is large enough
    if (categoryRefs.current.length <= index) {
      categoryRefs.current.length = index + 1;
    }
    
    if (!categoryRefs.current[index]) return;
    
    const nodeRect = categoryRefs.current[index]!.getBoundingClientRect();
    
    const nodeCenterX = nodeRect.left + nodeRect.width / 2;
    const nodeCenterY = nodeRect.top + nodeRect.height / 2;
    
    setDraggedIndex(index);
    setDragOffset({
      x: clientX - nodeCenterX,
      y: clientY - nodeCenterY,
    });
    
    // Add dragged node to search tags
    const nodeName = getNodeName(index);
    if (nodeName && !searchTags.includes(nodeName)) {
      setSearchTags(prev => [...prev, nodeName]);
    }
    
    // Update node state
    setNodeStates(prev => {
      const newMap = new Map(prev);
      const state = newMap.get(index) || { x: 0, y: 0, isDragging: false, mergeProgress: 0 };
      newMap.set(index, { ...state, isDragging: true });
      return newMap;
    });
    
    const isCustom = index >= categories.length;
    if (!isCustom) {
      fetchCategoryArtworksHandler(categories[index].name, index);
    } else {
      const customNode = customNodes[index - categories.length];
      if (customNode) {
        fetchCategoryArtworksHandler(customNode.name, index);
      }
    }
  }, [fetchCategoryArtworksHandler, customNodes, getNodeName, searchTags]);

  // Handle mouse/touch move
  const handlePointerMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (draggedIndex === null || !containerRef.current || !dragOffset) return;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    // Check if dragging a group
    const parentGroup = findParentGroup(draggedIndex);
    const groupNodes = parentGroup !== null ? getGroupNodes(parentGroup) : [draggedIndex];
    
    // Calculate new position directly from mouse/touch position
    const newPercentPos = getPercentPosition(
      clientX - dragOffset.x,
      clientY - dragOffset.y
    );
    
    // Update all nodes in group
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    
    setCustomPositions(prev => {
      const newMap = new Map(prev);
      const isDraggedCustom = draggedIndex >= categories.length;
      const draggedCurrentPos = getNodePosition(draggedIndex, isDraggedCustom);
      const draggedCurrentPixel = getPixelPosition(draggedCurrentPos.x, draggedCurrentPos.y);
      
      // Calculate delta from current position
      const newPixel = getPixelPosition(newPercentPos.x, newPercentPos.y);
      const deltaX = newPixel.x - draggedCurrentPixel.x;
      const deltaY = newPixel.y - draggedCurrentPixel.y;
      
      groupNodes.forEach(nodeIndex => {
        const isNodeCustom = nodeIndex >= categories.length;
        const nodePos = getNodePosition(nodeIndex, isNodeCustom);
        const nodePixel = getPixelPosition(nodePos.x, nodePos.y);
        const updatedPixel = {
          x: nodePixel.x + deltaX,
          y: nodePixel.y + deltaY,
        };
        const updatedPercent = getPercentPosition(
          updatedPixel.x + containerRect.left,
          updatedPixel.y + containerRect.top
        );
        newMap.set(nodeIndex, updatedPercent);
      });
      return newMap;
    });
    
    // Collision avoidance - push other nodes away
    if (containerRef.current) {
      setCustomPositions(prev => {
        const newMap = new Map(prev);
        let positionsChanged = false;
        const containerRect = containerRef.current!.getBoundingClientRect();
        
        // Check all nodes (categories + custom)
        const totalNodes = categories.length + customNodes.length;
        for (let otherIndex = 0; otherIndex < totalNodes; otherIndex++) {
          // Skip if it's the dragged node or part of the same group
          if (otherIndex === draggedIndex || groupNodes.includes(otherIndex)) continue;
          
          // Skip if the other node is a child in a group (orbital children handle themselves)
          const otherParentGroup = findParentGroup(otherIndex);
          if (otherParentGroup !== null && otherParentGroup !== otherIndex) continue;
          
          const distance = getNodeDistance(draggedIndex, otherIndex);
          
          // If too close, push the other node away
          if (distance < COLLISION_DISTANCE && distance > 0) {
            const isCustom1 = draggedIndex >= categories.length;
            const isCustom2 = otherIndex >= categories.length;
            const draggedPos = getNodePosition(draggedIndex, isCustom1);
            const otherPos = getNodePosition(otherIndex, isCustom2);
            
            // Convert percentage to pixels for calculation
            const draggedPixelX = (draggedPos.x / 100) * containerRect.width;
            const draggedPixelY = (draggedPos.y / 100) * containerRect.height;
            const otherPixelX = (otherPos.x / 100) * containerRect.width;
            const otherPixelY = (otherPos.y / 100) * containerRect.height;
            
            // Calculate direction from dragged node to other node (in pixels)
            const dx = otherPixelX - draggedPixelX;
            const dy = otherPixelY - draggedPixelY;
            const distancePixels = Math.sqrt(dx * dx + dy * dy);
            
            if (distancePixels > 0) {
              // Normalize direction
              const dirX = dx / distancePixels;
              const dirY = dy / distancePixels;
              
              // Calculate how much to push (stronger when closer)
              const pushAmount = (COLLISION_DISTANCE - distance) / COLLISION_DISTANCE;
              const pushPixels = pushAmount * COLLISION_PUSH_STRENGTH * 20; // push in pixels
              
              // Convert push back to percentage
              const pushXPercent = (pushPixels * dirX / containerRect.width) * 100;
              const pushYPercent = (pushPixels * dirY / containerRect.height) * 100;
              
              // Update other node position
              const currentOtherPos = newMap.get(otherIndex) || otherPos;
              const newOtherPos = {
                x: Math.max(5, Math.min(95, currentOtherPos.x + pushXPercent)),
                y: Math.max(5, Math.min(95, currentOtherPos.y + pushYPercent)),
              };
              
              newMap.set(otherIndex, newOtherPos);
              positionsChanged = true;
            }
          }
        }
        
        return positionsChanged ? newMap : prev;
      });
    }
    
    // Magnetic pull and merge detection
    let closestDistance = Infinity;
    let closestIndex: number | null = null;
    
    // Check all nodes (categories + custom)
    const totalNodes = categories.length + customNodes.length;
    for (let otherIndex = 0; otherIndex < totalNodes; otherIndex++) {
      if (otherIndex === draggedIndex || groupNodes.includes(otherIndex)) continue;
      
      // Skip if the other node is a child in a group
      const otherParentGroup = findParentGroup(otherIndex);
      if (otherParentGroup !== null && otherParentGroup !== otherIndex) continue;
      
      const distance = getNodeDistance(draggedIndex, otherIndex);
      
      // Only apply magnetic pull if nodes are far enough apart (not colliding)
      if (distance >= COLLISION_DISTANCE && distance < MAGNETIC_DISTANCE && distance < closestDistance) {
        closestDistance = distance;
        closestIndex = otherIndex;
      }
    }
    
    // Apply magnetic pull (only when not colliding)
    if (closestIndex !== null && closestDistance >= COLLISION_DISTANCE && closestDistance < MAGNETIC_DISTANCE) {
      const pullStrength = 1 - ((closestDistance - COLLISION_DISTANCE) / (MAGNETIC_DISTANCE - COLLISION_DISTANCE));
      const targetPos = getNodePosition(closestIndex);
      const currentPos = getNodePosition(draggedIndex);
      
      const pullX = (targetPos.x - currentPos.x) * pullStrength * 0.1;
      const pullY = (targetPos.y - currentPos.y) * pullStrength * 0.1;
      
      setCustomPositions(prev => {
        const newMap = new Map(prev);
        const current = newMap.get(draggedIndex) || getNodePosition(draggedIndex);
        newMap.set(draggedIndex, {
          x: current.x + pullX,
          y: current.y + pullY,
        });
        return newMap;
      });
    }
    
    // Calculate merge progress
    const mergeProgress = closestIndex !== null && closestDistance < MERGE_DISTANCE
      ? Math.max(0, Math.min(100, ((MERGE_DISTANCE - closestDistance) / MERGE_DISTANCE) * 100))
      : 0;
    
    setNodeStates(prev => {
      const newMap = new Map(prev);
      const state = newMap.get(draggedIndex) || { x: 0, y: 0, isDragging: true, mergeProgress: 0 };
      newMap.set(draggedIndex, { ...state, mergeProgress });
      if (closestIndex !== null) {
        const closestState = newMap.get(closestIndex) || { x: 0, y: 0, isDragging: false, mergeProgress: 0 };
        newMap.set(closestIndex, { ...closestState, mergeProgress });
      }
      return newMap;
    });
  }, [draggedIndex, dragOffset, getNodePosition, getPixelPosition, getPercentPosition, getNodeDistance, findParentGroup, getGroupNodes, customNodes.length]);

  // Handle mouse/touch end
  const handlePointerEnd = useCallback(() => {
    if (draggedIndex === null) return;
    
    // Check if dragged node is a parent of a group
    const draggedGroup = findParentGroup(draggedIndex);
    const isDraggedNodeParent = draggedGroup === draggedIndex;
    const draggedGroupNodes = draggedGroup !== null ? getGroupNodes(draggedGroup) : [draggedIndex];
    
    // Check for merge with nodes NOT in the same group
    let merged = false;
    let mergeTarget: number | null = null;
    
    categories.forEach((_, otherIndex) => {
      // Skip if it's the dragged node
      if (otherIndex === draggedIndex) return;
      
      // Skip if it's already in the same group
      if (draggedGroupNodes.includes(otherIndex)) return;
      
      // Skip if the other node is a child in a different group
      const otherParentGroup = findParentGroup(otherIndex);
      if (otherParentGroup !== null && otherParentGroup !== otherIndex) {
        // Check distance to the parent of that group instead
        const otherParent = otherParentGroup;
        if (draggedGroupNodes.includes(otherParent)) return; // Same group
        const distance = getNodeDistance(draggedIndex, otherParent);
        if (distance < MERGE_DISTANCE) {
          merged = true;
          mergeTarget = otherParent;
        }
        return;
      }
      
      const distance = getNodeDistance(draggedIndex, otherIndex);
      if (distance < MERGE_DISTANCE) {
        merged = true;
        mergeTarget = otherIndex;
      }
    });
    
    if (merged && mergeTarget !== null) {
      // Check if mergeTarget is already in a group
      const targetParentGroup = findParentGroup(mergeTarget);
      const targetIsParent = targetParentGroup === mergeTarget;
      
      let finalParent: number;
      let finalChildren: number[];
      
      if (targetParentGroup !== null && targetIsParent) {
        // Target is a parent - merge dragged group into target group
        finalParent = targetParentGroup;
        const existingGroup = nodeGroups.get(targetParentGroup)!;
        finalChildren = [...existingGroup.children];
        
        if (isDraggedNodeParent) {
          // Dragged node is a parent - add it and all its children
          finalChildren.push(draggedIndex, ...nodeGroups.get(draggedIndex)!.children);
        } else {
          // Dragged node is a child - add it and its siblings
          finalChildren.push(draggedIndex);
          if (draggedGroup !== null && draggedGroup !== draggedIndex) {
            const draggedGroupData = nodeGroups.get(draggedGroup);
            if (draggedGroupData) {
              draggedGroupData.children.forEach(child => {
                if (child !== draggedIndex && !finalChildren.includes(child)) {
                  finalChildren.push(child);
                }
              });
            }
          }
        }
      } else if (isDraggedNodeParent) {
        // Dragged node is a parent, target is not - make dragged node the parent
        finalParent = draggedIndex;
        const existingGroup = nodeGroups.get(draggedIndex)!;
        finalChildren = [...existingGroup.children];
        if (targetParentGroup !== null) {
          // Target is a child in another group - add that entire group
          const targetGroup = nodeGroups.get(targetParentGroup)!;
          finalChildren.push(targetParentGroup, ...targetGroup.children);
        } else {
          finalChildren.push(mergeTarget);
        }
      } else {
        // Neither is a parent - make target the parent
        finalParent = mergeTarget;
        if (draggedGroup !== null) {
          const draggedGroupData = nodeGroups.get(draggedGroup)!;
          finalChildren = [draggedIndex, ...draggedGroupData.children];
        } else {
          finalChildren = [draggedIndex];
        }
      }
      
      // Move dragged node to parent position
      const parentPos = getNodePosition(finalParent);
      setCustomPositions(prev => {
        const newMap = new Map(prev);
        newMap.set(draggedIndex, parentPos);
        return newMap;
      });
      
      // Create/update group
      setNodeGroups(prev => {
        const newMap = new Map(prev);
        // Get the name of the dragged node (could be category or custom)
        const draggedNodeName = getNodeName(draggedIndex);
        
        newMap.set(finalParent, {
          parentIndex: finalParent,
          children: finalChildren,
          lastMergedLabel: draggedNodeName || 'Unknown',
        });
        // Remove old groups
        if (draggedGroup !== null && draggedGroup !== finalParent) {
          newMap.delete(draggedGroup);
        }
        if (targetParentGroup !== null && targetParentGroup !== finalParent && targetParentGroup !== draggedGroup) {
          newMap.delete(targetParentGroup);
        }
        return newMap;
      });
      
      // Add all merged nodes to search tags
      const allMergedNodeNames: string[] = [];
      
      // Add parent node name
      const parentName = getNodeName(finalParent);
      if (parentName) allMergedNodeNames.push(parentName);
      
      // Add all children node names
      finalChildren.forEach(childIndex => {
        const childName = getNodeName(childIndex);
        if (childName && !allMergedNodeNames.includes(childName)) {
          allMergedNodeNames.push(childName);
        }
      });
      
      // Add to search tags (avoid duplicates)
      setSearchTags(prev => {
        const newTags = [...prev];
        allMergedNodeNames.forEach(name => {
          if (name && !newTags.includes(name)) {
            newTags.push(name);
          }
        });
        return newTags;
      });
      
      // Position children statically around parent (no orbital motion)
      if (containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        const parentPos = getNodePosition(finalParent);
        const parentPixelX = (parentPos.x / 100) * containerRect.width;
        const parentPixelY = (parentPos.y / 100) * containerRect.height;
        
        setCustomPositions(prev => {
          const newMap = new Map(prev);
          finalChildren.forEach((childIndex, idx) => {
            const angle = (idx / finalChildren.length) * Math.PI * 2;
            const childPixelX = parentPixelX + Math.cos(angle) * ORBITAL_RADIUS;
            const childPixelY = parentPixelY + Math.sin(angle) * ORBITAL_RADIUS;
            
            const newPercent = {
              x: (childPixelX / containerRect.width) * 100,
              y: (childPixelY / containerRect.height) * 100,
            };
            
            newMap.set(childIndex, newPercent);
          });
          return newMap;
        });
      }
    } else if (isDraggedNodeParent) {
      // No merge, but dragged node is a parent - update children positions relative to new parent position
      if (containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        const parentPos = getNodePosition(draggedIndex);
        const parentPixelX = (parentPos.x / 100) * containerRect.width;
        const parentPixelY = (parentPos.y / 100) * containerRect.height;
        const group = nodeGroups.get(draggedIndex);
        
        if (group) {
          setCustomPositions(prev => {
            const newMap = new Map(prev);
            group.children.forEach((childIndex, idx) => {
              const angle = (idx / group.children.length) * Math.PI * 2;
              const childPixelX = parentPixelX + Math.cos(angle) * ORBITAL_RADIUS;
              const childPixelY = parentPixelY + Math.sin(angle) * ORBITAL_RADIUS;
              
              const newPercent = {
                x: (childPixelX / containerRect.width) * 100,
                y: (childPixelY / containerRect.height) * 100,
              };
              
              newMap.set(childIndex, newPercent);
            });
            return newMap;
          });
        }
      }
    }
    
    // Reset dragging state
    setNodeStates(prev => {
      const newMap = new Map(prev);
      const state = newMap.get(draggedIndex) || { x: 0, y: 0, isDragging: false, mergeProgress: 0 };
      newMap.set(draggedIndex, { ...state, isDragging: false, mergeProgress: 0 });
      return newMap;
    });
    
    setDraggedIndex(null);
    setDragOffset(null);
    setPreviewArtworks([]);
    setSelectedCategoryIndex(null);
    // Don't clear tappedLabelIndex on drag end - let user control it via clicks
  }, [draggedIndex, getNodeDistance, findParentGroup, nodeGroups, getNodePosition, getGroupNodes, getNodeName]);

  // Global mouse/touch handlers
  useEffect(() => {
    if (draggedIndex === null) return;
    
    const handleMove = (e: MouseEvent | TouchEvent) => handlePointerMove(e);
    const handleEnd = () => handlePointerEnd();
    
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchend', handleEnd);
    
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [draggedIndex, handlePointerMove, handlePointerEnd]);

  // Position merged children statically (no orbital motion)
  useEffect(() => {
    if (!containerRef.current || nodeGroups.size === 0) return;
    
    setCustomPositions(prev => {
      const newMap = new Map(prev);
      let updated = false;
      const containerRect = containerRef.current!.getBoundingClientRect();
      
      nodeGroups.forEach((group, parentIndex) => {
        const parentPos = getNodePosition(parentIndex);
        const parentPixelX = (parentPos.x / 100) * containerRect.width;
        const parentPixelY = (parentPos.y / 100) * containerRect.height;
        
        group.children.forEach((childIndex, idx) => {
          // Check if position already set for this child
          if (newMap.has(childIndex)) return;
          
          // Position children in a static circle around parent
          const angle = (idx / group.children.length) * Math.PI * 2;
          const childPixelX = parentPixelX + Math.cos(angle) * ORBITAL_RADIUS;
          const childPixelY = parentPixelY + Math.sin(angle) * ORBITAL_RADIUS;
          
          const newPercent = {
            x: (childPixelX / containerRect.width) * 100,
            y: (childPixelY / containerRect.height) * 100,
          };
          
          newMap.set(childIndex, newPercent);
          updated = true;
        });
      });
      
      return updated ? newMap : prev;
    });
  }, [nodeGroups, getNodePosition]);

  // Calculate line position and image positions for selected category
  const getLineAndImagePositions = useCallback((categoryIndex: number | null) => {
    if (categoryIndex === null || categoryIndex < 0 || !searchInputRef.current || !containerRef.current) return null;

    const category = categories[categoryIndex];
    if (!category) return null;

    // Use fixed center point (50%, 50%) for stability
    const centerXPercent = 50;
    const centerYPercent = 50;

    // Use custom position if available (dynamically updated)
    const isCustom = categoryIndex >= categories.length;
    const nodePos = getNodePosition(categoryIndex, isCustom);
    const categoryXPercent = nodePos.x;
    const categoryYPercent = nodePos.y;

    const dx = categoryXPercent - centerXPercent;
    const dy = categoryYPercent - centerYPercent;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx);

    const positions = [
      { percent: 0.3, offset: -80 },
      { percent: 0.5, offset: 40 },
      { percent: 0.7, offset: 80 },
    ];

    const imagePositions = positions.map(({ percent, offset }) => {
      const x = centerXPercent + (dx / distance) * (distance * percent);
      const y = centerYPercent + (dy / distance) * (distance * percent);

      const perpAngle = angle + Math.PI / 2;
      const offsetX = Math.cos(perpAngle) * offset;
      const offsetY = Math.sin(perpAngle) * offset;

      return {
        x: x + offsetX,
        y: y + offsetY,
      };
    });

    return {
      lineStart: { x: centerXPercent, y: centerYPercent },
      lineEnd: { x: categoryXPercent, y: categoryYPercent },
      imagePositions,
    };
  }, [getNodePosition]);

  return (
    <div ref={containerRef} className={styles.container}>
      {isTransitioning && (
        <motion.div
          className={styles.transitionOverlay}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.6, ease: "linear" }}
        />
      )}
      {/* Straight lines with gaps at categories - dynamically calculated */}
      <svg className={styles.linesContainer} style={{ pointerEvents: 'none' }}>
        {refsReady && categories.map((category, index) => {
          // Calculate line start point dynamically based on current input position
          if (!searchInputRef.current || !containerRef.current) return null;
          
          const searchInput = searchInputRef.current;
          const container = containerRef.current;
            const containerRect = container.getBoundingClientRect();
            const inputRect = searchInput.getBoundingClientRect();
            
            const containerWidth = containerRect.width;
            const containerHeight = containerRect.height;
            const inputWidth = Math.max(inputRect.width, 320);
            const inputHeight = Math.max(inputRect.height, 40);
            
            // Use fixed center point (50%, 50%) for stability
            const centerXPercent = 50;
            const centerYPercent = 50;
            const halfWidth = (inputWidth / containerWidth) * 100 / 2;
            const halfHeight = (inputHeight / containerHeight) * 100 / 2;

            // Use current node position (updates dynamically)
            const nodePos = getNodePosition(index, false);
            const dx = nodePos.x - centerXPercent;
            const dy = nodePos.y - centerYPercent;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance === 0) return null;
            
            const angle = Math.atan2(dy, dx);

            let t = 0;
            const cosAngle = Math.abs(Math.cos(angle));
            const sinAngle = Math.abs(Math.sin(angle));

            const t1 = halfWidth / (cosAngle || 0.001);
            const t2 = halfHeight / (sinAngle || 0.001);
            t = Math.min(t1, t2);

            const isRetroOrFuturistic = category.name === "RETRO" || category.name === "FUTURISTIC";
            const paddingMultiplier = isRetroOrFuturistic ? 0.5 : 1.1;
            const paddingDistance = Math.max(halfWidth, halfHeight) * paddingMultiplier;
            t += paddingDistance;

            const startX = centerXPercent + (dx / distance) * t;
            const startY = centerYPercent + (dy / distance) * t;

            const totalDx = nodePos.x - 50;
            const totalDy = nodePos.y - 50;

            const x1End = 50 + totalDx * 0.90;
            const y1End = 50 + totalDy * 0.90;

            const x2Start = 50 + totalDx * 1.10;
            const y2Start = 50 + totalDy * 1.10;

            const x2End = 50 + totalDx * 5;
            const y2End = 50 + totalDy * 5;

            return (
              <g key={index}>
                <line
                  x1={`${startX}%`}
                  y1={`${startY}%`}
                  x2={`${x1End}%`}
                  y2={`${y1End}%`}
                  stroke="#F2FFB0"
                  strokeWidth="2.1"
                  opacity="0.9"
                />
                <line
                  x1={`${x2Start}%`}
                  y1={`${y2Start}%`}
                  x2={`${x2End}%`}
                  y2={`${y2End}%`}
                  stroke="#F2FFB0"
                  strokeWidth="2.1"
                  opacity="0.9"
                />
              </g>
            );
        })}

        {/* Yellow dotted lines between category lines - dynamically calculated */}
        {refsReady && (() => {
          if (!searchInputRef.current || !containerRef.current) return null;

          const searchInput = searchInputRef.current;
          const container = containerRef.current;
            const containerRect = container.getBoundingClientRect();
            const inputRect = searchInput.getBoundingClientRect();

            const containerWidth = containerRect.width;
            const containerHeight = containerRect.height;
            const inputWidth = Math.max(inputRect.width, 320);
            const inputHeight = Math.max(inputRect.height, 40);

            // Use fixed center point (50%, 50%) for stability
            const centerXPercent = 50;
            const centerYPercent = 50;
            const halfWidth = (inputWidth / containerWidth) * 100 / 2;
            const halfHeight = (inputHeight / containerHeight) * 100 / 2;

            // Use current node positions (updates dynamically)
            const categoryAngles = categories.map((cat, idx) => {
              const nodePos = getNodePosition(idx, false);
              const dx = nodePos.x - 50;
              const dy = nodePos.y - 50;
              return {
                name: cat.name,
                angle: Math.atan2(dy, dx),
                index: idx
              };
            }).sort((a, b) => a.angle - b.angle);

            const yellowLines = [];
            for (let i = 0; i < categoryAngles.length; i++) {
              const current = categoryAngles[i];
              const next = categoryAngles[(i + 1) % categoryAngles.length];

              let midAngle = (current.angle + next.angle) / 2;

              if (i === categoryAngles.length - 1) {
                const currentAngleNorm = current.angle < 0 ? current.angle + 2 * Math.PI : current.angle;
                const nextAngleNorm = next.angle < 0 ? next.angle + 2 * Math.PI : next.angle;
                const angleDiff = nextAngleNorm - currentAngleNorm;
                midAngle = currentAngleNorm + angleDiff / 2;
                if (midAngle > Math.PI) midAngle -= 2 * Math.PI;
              }

              const dx = Math.cos(midAngle);
              const dy = Math.sin(midAngle);

              const cosAngle = Math.abs(Math.cos(midAngle));
              const sinAngle = Math.abs(Math.sin(midAngle));

              const t1 = halfWidth / (cosAngle || 0.001);
              const t2 = halfHeight / (sinAngle || 0.001);
              let t = Math.min(t1, t2);

              const paddingDistance = Math.max(halfWidth, halfHeight) * 1.1;
              t += paddingDistance;

              const startX = centerXPercent + dx * t;
              const startY = centerYPercent + dy * t;

              const totalDx = Math.cos(midAngle) * 500;
              const totalDy = Math.sin(midAngle) * 500;
              const endX = 50 + totalDx;
              const endY = 50 + totalDy;

              yellowLines.push(
                <line
                  key={`yellow-${i}`}
                  x1={`${startX}%`}
                  y1={`${startY}%`}
                  x2={`${endX}%`}
                  y2={`${endY}%`}
                  stroke="#F2FFB0"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                  opacity="0.7"
                />
              );
            }

            return <g>{yellowLines}</g>;
        })()}
      </svg>

      {categories.map((category, index) => {
        const group = nodeGroups.get(index);
        const parentGroup = findParentGroup(index);
        const isParent = group !== undefined;
        const isChild = parentGroup !== null && parentGroup !== index;
        const nodeState = nodeStates.get(index) || { x: 0, y: 0, isDragging: false, mergeProgress: 0 };
        const position = getNodePosition(index, false);
        const showImage = isParent && group?.lastMergedLabel;
        const isTapped = tappedLabelIndices.has(index);
        const showTappedImage = isTapped && LABEL_IMAGES[category.name];
        
        // Skip rendering if it's a child (will be rendered as orbital)
        if (isChild) return null;
        
        return (
          <motion.div
          key={index}
          ref={(el) => { categoryRefs.current[index] = el; }}
          className={`${styles.category} ${category.positionClass}`}
            style={{
              left: `${position.x}%`,
              top: `${position.y}%`,
              ...(nodeState.isDragging && {
                zIndex: 100,
              }),
              ...(nodeState.mergeProgress > 0 && {
                filter: `blur(${nodeState.mergeProgress * 0.1}px)`,
                opacity: 1 - (nodeState.mergeProgress * 0.005),
              }),
            }}
            initial={{ x: '-50%', y: '-50%' }}
            onMouseDown={(e) => handlePointerStart(e, index)}
            onTouchStart={(e) => handlePointerStart(e, index)}
          onClick={() => handleCategoryClick(category.name, index)}
            animate={{
              x: '-50%',
              y: '-50%',
              color: isParent ? '#FF6B35' : '#F2FFB0',
            }}
            transition={{ duration: 0.2, ease: "linear" }}
          >
            {showImage && LABEL_IMAGES[group!.lastMergedLabel] ? (
              <div className={styles.mergedNodeContent}>
                <Image
                  src={LABEL_IMAGES[group!.lastMergedLabel]}
                  alt={group!.lastMergedLabel}
                  width={80}
                  height={80}
                  className={styles.mergedNodeImage}
                  unoptimized
                />
                {group!.children.length > 0 && (
                  <div className={styles.groupBadge}>
                    {group!.children.length + 1}
                  </div>
                )}
                <div className={styles.labelOverlay}>
          {category.name}
        </div>
              </div>
            ) : (
              <div className={styles.categoryContent}>
                {showTappedImage && (
                  <div className={styles.tappedLabelImage}>
                    <Image
                      src={LABEL_IMAGES[category.name]}
                      alt={category.name}
                      width={80}
                      height={80}
                      className={styles.tappedImage}
                      unoptimized
                    />
                  </div>
                )}
                <span>{category.name}</span>
              </div>
            )}
          </motion.div>
        );
      })}
      
      {/* Render custom nodes */}
      {customNodes.map((customNode, idx) => {
        const customIndex = categories.length + idx;
        const group = nodeGroups.get(customIndex);
        const parentGroup = findParentGroup(customIndex);
        const isParent = group !== undefined;
        const isChild = parentGroup !== null && parentGroup !== customIndex;
        const nodeState = nodeStates.get(customIndex) || { x: 0, y: 0, isDragging: false, mergeProgress: 0 };
        const position = getNodePosition(customIndex, true);
        const isTapped = tappedLabelIndices.has(customIndex);
        const showTappedImage = isTapped && LABEL_IMAGES[customNode.name];
        
        // Skip rendering if it's a child
        if (isChild) return null;
        
        return (
          <motion.div
            key={customNode.id}
            ref={(el) => { 
              if (categoryRefs.current.length <= customIndex) {
                categoryRefs.current.length = customIndex + 1;
              }
              categoryRefs.current[customIndex] = el; 
            }}
            className={styles.category}
            style={{
              left: `${position.x}%`,
              top: `${position.y}%`,
              ...(nodeState.isDragging && {
                zIndex: 100,
              }),
              ...(nodeState.mergeProgress > 0 && {
                filter: `blur(${nodeState.mergeProgress * 0.1}px)`,
                opacity: 1 - (nodeState.mergeProgress * 0.005),
              }),
            }}
            initial={{ x: '-50%', y: '-50%' }}
            onMouseDown={(e) => handlePointerStart(e, customIndex)}
            onTouchStart={(e) => handlePointerStart(e, customIndex)}
            onClick={() => handleCategoryClick(customNode.name, customIndex)}
            animate={{
              x: '-50%',
              y: '-50%',
              color: isParent ? '#FF6B35' : '#F2FFB0',
            }}
            transition={{ duration: 0.2, ease: "linear" }}
          >
            <div className={styles.categoryContent}>
              {showTappedImage && (
                <div className={styles.tappedLabelImage}>
                  <Image
                    src={LABEL_IMAGES[customNode.name]}
                    alt={customNode.name}
                    width={80}
                    height={80}
                    className={styles.tappedImage}
                    unoptimized
                  />
                </div>
              )}
              <span>{customNode.name}</span>
            </div>
          </motion.div>
        );
      })}
      
      {/* Render lines for custom nodes */}
      {customNodes.length > 0 && searchInputRef.current && containerRef.current && (
        <svg className={styles.linesContainer} style={{ pointerEvents: 'none', zIndex: 5 }}>
          {customNodes.map((customNode, idx) => {
            const customIndex = categories.length + idx;
            const nodePos = getNodePosition(customIndex, true);
            
            if (!searchInputRef.current || !containerRef.current) return null;
            
            const searchInput = searchInputRef.current;
            const container = containerRef.current;
            const containerRect = container.getBoundingClientRect();
            const inputRect = searchInput.getBoundingClientRect();
            
            const containerWidth = containerRect.width;
            const containerHeight = containerRect.height;
            const inputWidth = Math.max(inputRect.width, 320);
            const inputHeight = Math.max(inputRect.height, 40);
            
            // Use fixed center point (50%, 50%) for stability
            const centerXPercent = 50;
            const centerYPercent = 50;
            const halfWidth = (inputWidth / containerWidth) * 100 / 2;
            const halfHeight = (inputHeight / containerHeight) * 100 / 2;
            
            const dx = nodePos.x - centerXPercent;
            const dy = nodePos.y - centerYPercent;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const angle = Math.atan2(dy, dx);
            
            let t = 0;
            const cosAngle = Math.abs(Math.cos(angle));
            const sinAngle = Math.abs(Math.sin(angle));
            
            const t1 = halfWidth / cosAngle;
            const t2 = halfHeight / sinAngle;
            t = Math.min(t1, t2);
            
            const paddingDistance = Math.max(halfWidth, halfHeight) * 1.1;
            t += paddingDistance;
            
            const startX = centerXPercent + (dx / distance) * t;
            const startY = centerYPercent + (dy / distance) * t;
            
            const totalDx = nodePos.x - 50;
            const totalDy = nodePos.y - 50;
            
            const x1End = 50 + totalDx * 0.90;
            const y1End = 50 + totalDy * 0.90;
            const x2Start = 50 + totalDx * 1.10;
            const y2Start = 50 + totalDy * 1.10;
            const x2End = 50 + totalDx * 5;
            const y2End = 50 + totalDy * 5;
            
            return (
              <g key={`custom-line-${customNode.id}`}>
                <line
                  x1={`${startX}%`}
                  y1={`${startY}%`}
                  x2={`${x1End}%`}
                  y2={`${y1End}%`}
                  stroke="#F2FFB0"
                  strokeWidth="2.1"
                  opacity="0.9"
                />
                <line
                  x1={`${x2Start}%`}
                  y1={`${y2Start}%`}
                  x2={`${x2End}%`}
                  y2={`${y2End}%`}
                  stroke="#F2FFB0"
                  strokeWidth="2.1"
                  opacity="0.9"
                />
              </g>
            );
          })}
        </svg>
      )}
      
      {/* Render orbital children */}
      {Array.from(nodeGroups.entries()).map(([, group]) => {
        return group.children.map((childIndex) => {
          const childPosition = getNodePosition(childIndex);
          
          return (
            <motion.div
              key={`child-${childIndex}`}
              className={`${styles.category} ${styles.orbitalChild}`}
              style={{
                left: `${childPosition.x}%`,
                top: `${childPosition.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              animate={{
                x: '-50%',
                y: '-50%',
                scale: 0.7,
                opacity: 1,
              }}
              transition={{ duration: 0.2, ease: "linear" }}
            >
              {childIndex < categories.length 
                ? categories[childIndex].name 
                : customNodes[childIndex - categories.length]?.name || ''}
            </motion.div>
          );
        });
      })}

      {/* Preview images positioned along the line */}
      {selectedCategoryIndex !== null && previewArtworks.length > 0 && (() => {
        const positions = getLineAndImagePositions(selectedCategoryIndex);
        if (!positions) return null;

        return (
          <>
            {previewArtworks.map((artwork, idx) => {
              const position = positions.imagePositions[idx];
              if (!position) return null;

              const primaryAsset = artwork.assets?.[artwork.primaryAssetIndex || 0] || artwork.assets?.[0];
              const imageUrl = primaryAsset?.url;
              if (!imageUrl) return null;

              return (
                <motion.div
                  key={artwork.id}
                  className={styles.linePreviewImage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: "linear" }}
                  style={{
                    left: `${position.x}%`,
                    top: `${position.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <Image
                    src={imageUrl}
                    alt={artwork.title || "Artwork"}
                    width={150}
                    height={150}
                    className={styles.previewImageOnLine}
                    unoptimized
                  />
                </motion.div>
              );
            })}
          </>
        );
      })()}

      {/* Fixed WHIMSICAL icon at bottom */}
      <div 
        className={styles.whimsicalIconFixed}
        onClick={handleWhimsicalIconClick}
      >
        <svg width="32" height="27" viewBox="0 0 32 27" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14.9487 26.4412L0.153364 1.8338C-0.163771 1.30194 0.0265117 0.623931 0.580438 0.319436C0.958885 0.110347 1.42613 0.124558 1.78978 0.353946C5.41567 2.69451 9.6103 4.09925 13.9656 4.43217C19.7205 4.80568 25.4374 3.31162 30.2007 0.189512C30.7293 -0.153555 31.4481 -0.0175437 31.8033 0.48995C32.0549 0.849257 32.0655 1.31412 31.8329 1.68561L16.9551 26.4412C16.638 26.973 15.9339 27.1578 15.38 26.8533C15.2003 26.7558 15.0502 26.6117 14.9487 26.4412Z" fill="#F2FFB3"/>
        </svg>
      </div>

      {/* Search section */}
      <div className={styles.searchSection}>
        <div
          className={styles.searchLabel}
          onClick={handleLabelClick}
          style={{ cursor: "pointer" }}
        >
          WHAT ARE YOU SEARCHING FOR?
        </div>
        <div className={styles.searchWrapper}>
          <div className={styles.searchInputContainer}>
            {searchTags.map((tag, index) => (
              <div key={index} className={styles.searchTag}>
                <span className={styles.tagText}>{tag}</span>
                <button
                  className={styles.tagRemove}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeTag(index);
                  }}
                  aria-label="Remove tag"
                >
                  <X size={12} strokeWidth={2.5} />
                </button>
              </div>
            ))}
            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onChange={handleSearchChange}
              onKeyDown={handleSearchKeyDown}
              onClick={handleInputClick}
              className={styles.searchInput}
              placeholder=""
            />
          </div>
        </div>
      </div>
    </div>
  );
}

