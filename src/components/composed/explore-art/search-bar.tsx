import { RefObject, useState, KeyboardEvent } from "react";

interface SearchBarProps {
  searchBarRef: RefObject<HTMLDivElement | null>;
  searchQuery?: string[];
  onRemoveTag?: (index: number) => void;
  onCreateNode?: (label: string) => void;
}

export const SearchBar = ({
  searchBarRef,
  searchQuery = [],
  onRemoveTag,
  onCreateNode,
}: SearchBarProps) => {
  const [inputValue, setInputValue] = useState("");

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === " " || e.key === "Space") {
      e.preventDefault();
      const trimmedValue = inputValue.trim();
      if (trimmedValue && onCreateNode) {
        onCreateNode(trimmedValue.toUpperCase());
        setInputValue("");
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };
  return (
    <div className="relative z-10 flex flex-col items-center" style={{ zIndex: 3 }}>
      {/* "WHAT ARE YOU SEARCHING FOR?" text */}
      <div className="text-white uppercase text-lg mb-4 font-mono tracking-wide">
        WHAT ARE YOU SEARCHING FOR?
      </div>

      {/* Search Bar */}
      <div className="relative">
        <div
          ref={searchBarRef}
          className="bg-white rounded-full px-4 py-3 flex items-center min-w-[400px] flex-wrap gap-2"
        >
          {/* Magnifying Glass Icon - Dotted/Thin */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            className="mr-3 flex-shrink-0"
          >
            <circle
              cx="9"
              cy="9"
              r="6"
              stroke="#ff6b35"
              strokeWidth="1"
              strokeDasharray="2,2"
              fill="none"
            />
            <path
              d="M13 13L17 17"
              stroke="#ff6b35"
              strokeWidth="1"
              strokeDasharray="2,2"
              strokeLinecap="round"
            />
          </svg>

          {/* Search tags */}
          {searchQuery.map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-2 py-1 bg-[#ff6b35] text-white text-sm rounded-full"
            >
              {tag}
              {onRemoveTag && (
                <button
                  onClick={() => onRemoveTag(index)}
                  className="ml-1 hover:opacity-70"
                >
                  ×
                </button>
              )}
            </span>
          ))}

          <input
            type="text"
            value={inputValue}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={searchQuery.length === 0 ? "Type and press space to create node" : ""}
            className="flex-1 bg-transparent text-[#ff6b35] placeholder-[#ff6b35]/50 outline-none text-base min-w-[100px]"
          />
        </div>
      </div>
    </div>
  );
};
