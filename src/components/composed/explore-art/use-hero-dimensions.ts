import { useState, useRef, useEffect } from "react";

interface Dimensions {
  containerCenter: { x: number; y: number };
  searchBarCenter: { x: number; y: number };
  searchBarRadius: number;
  viewportSize: { width: number; height: number };
  labelTextWidths: Record<number, number>;
}

/**
 * Custom hook to manage Hero component dimensions and measurements
 */
export const useHeroDimensions = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const searchBarRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [dimensions, setDimensions] = useState<Dimensions>({
    containerCenter: { x: 0, y: 0 },
    searchBarCenter: { x: 0, y: 0 },
    searchBarRadius: 0,
    viewportSize: { width: 0, height: 0 },
    labelTextWidths: {},
  });

  // Update container and search bar dimensions
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions((prev) => ({
          ...prev,
          containerCenter: {
            x: rect.width / 2,
            y: rect.height / 2,
          },
          viewportSize: {
            width: rect.width,
            height: rect.height,
          },
        }));
      }

      if (searchBarRef.current) {
        const containerRect = containerRef.current?.getBoundingClientRect();
        const searchBarRect = searchBarRef.current.getBoundingClientRect();

        if (containerRect) {
          // Calculate search bar center relative to container
          const searchBarCenterX =
            searchBarRect.left - containerRect.left + searchBarRect.width / 2;
          const searchBarCenterY =
            searchBarRect.top - containerRect.top + searchBarRect.height / 2;

          setDimensions((prev) => ({
            ...prev,
            searchBarCenter: {
              x: searchBarCenterX,
              y: searchBarCenterY,
            },
          }));
        }

        // Calculate the distance from center to outer edge of search bar (diagonal)
        const halfWidth = searchBarRect.width / 2;
        const halfHeight = searchBarRect.height / 2;
        const radius = Math.sqrt(
          halfWidth * halfWidth + halfHeight * halfHeight
        );
        setDimensions((prev) => ({
          ...prev,
          searchBarRadius: radius,
        }));
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // Measure label text widths after render
  useEffect(() => {
    const widths: Record<number, number> = {};
    labelRefs.current.forEach((ref, index) => {
      if (ref) {
        const rect = ref.getBoundingClientRect();
        widths[index] = rect.width;
      }
    });
    if (Object.keys(widths).length > 0) {
      setDimensions((prev) => ({
        ...prev,
        labelTextWidths: widths,
      }));
    }
  }, [dimensions.containerCenter, dimensions.searchBarCenter]);

  return {
    containerRef,
    searchBarRef,
    labelRefs,
    dimensions,
  };
};


