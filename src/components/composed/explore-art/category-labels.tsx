import { LABEL_POSITIONS } from "./labels";
import { polarToCartesian } from "./utils";

interface CategoryLabelsProps {
  searchBarCenter: { x: number; y: number };
  labelRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
}

export const CategoryLabels = ({
  searchBarCenter,
  labelRefs,
}: CategoryLabelsProps) => {
  if (searchBarCenter.x === 0 || searchBarCenter.y === 0) {
    return null;
  }

  return (
    <>
      {LABEL_POSITIONS.map((position, index) => {
        const { x, y } = polarToCartesian(position.angle, position.distance);
        const isWhimsical = position.label === "WHIMSICAL";

        return (
          <div
            key={index}
            ref={(el) => {
              labelRefs.current[index] = el;
            }}
            className="absolute text-[#FFF8E7] uppercase text-sm font-sans font-bold tracking-wide whitespace-nowrap"
            style={{
              left: `${searchBarCenter.x}px`,
              top: `${searchBarCenter.y}px`,
              transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
              zIndex: 2,
            }}
          >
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
          </div>
        );
      })}
    </>
  );
};


