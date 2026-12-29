
"use client";

import { useState, KeyboardEvent, useEffect, useRef, useCallback, type ReactNode } from "react";
import Image from "next/image";
import Dropdown from "@/components/ui/dropdown";
import { X } from "lucide-react";
import { useMediaQuery } from "@/hooks/query/use-media-query";

interface SearchBarProps {
    onSearch?: (query: string) => void;
    onFilterTypeChange?: (type: string) => void;
    defaultValue?: string;
    categories?: string[];
    onRemoveCategory?: (index: number) => void;
    addonBefore?: ReactNode;
}

export default function SearchBar({ onSearch, onFilterTypeChange, defaultValue = "", categories = [], onRemoveCategory, addonBefore }: SearchBarProps) {
    const [searchQuery, setSearchQuery] = useState(defaultValue);
    const [searchType, setSearchType] = useState("ALL MEDIA");
    const previousQueryRef = useRef(searchQuery);

    // Use the hook for responsive logic (Hydration safe)
    const isMobile = useMediaQuery("(max-width: 640px)");

    // Placeholder logic
    const placeholderText = isMobile
        ? "Search artworks..."
        : "Search AI-collaborated images and videos from global artists ✨";

    // Sync with defaultValue changes
    useEffect(() => {
        setSearchQuery(defaultValue);
    }, [defaultValue]);

    const handleSearch = useCallback(() => {
        if (onSearch) {
            onSearch(searchQuery.trim());
        }
    }, [onSearch, searchQuery]);

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    };

    // Trigger search on clear
    useEffect(() => {
        const trimmedQuery = searchQuery.trim();
        const previousQuery = previousQueryRef.current.trim();
        if (previousQuery && !trimmedQuery) {
            handleSearch();
        }
        previousQueryRef.current = searchQuery;
    }, [searchQuery, handleSearch]);

    const handleTypeChange = (type: string) => {
        setSearchType(type);
        if (onFilterTypeChange) {
            // eslint-disable-next-line prefer-const
            let normalizedType = type === "ALL MEDIA" ? "all media"
                : type === "IMAGES" ? "images"
                    : type === "VIDEOS" ? "videos"
                        : type === "GIFS" ? "gifs"
                            : type.toLowerCase();
            onFilterTypeChange(normalizedType);
        }
    };

    return (
        <div className="relative grid grid-cols-[auto_1fr_auto] sm:grid-cols-[auto_auto_1fr] items-stretch gap-0 w-full max-w-full overflow-visible bg-paper border-t border-night-sky">

            {/* Slot: Addon Before (Refine) - Order 1 */}
            {addonBefore && (
                <div className="contents">
                    <div className="order-1 col-start-1 border-r border-night-sky flex w-auto sm:border-r-0">
                        {addonBefore}
                    </div>
                </div>
            )}

            {/* Dropdown - Mobile: Order 3 (Right). Desktop: Order 2 (Left) */}
            <div className={`
                flex border-night-sky
                order-3 col-start-3 border-l
                sm:order-2 sm:col-start-2 sm:border-l sm:border-r-0
            `}>
                <Dropdown
                    label={searchType}
                    items={["ALL MEDIA", "IMAGES", "VIDEOS", "GIFS"]}
                    className="font-subheader w-[120px] sm:w-[160px] rounded-none px-2 sm:px-4 h-full !border-0"
                    itemClassName="font-subheader"
                    onSelect={handleTypeChange}
                />
            </div>

            {/* Input - Mobile: Order 2 (Middle). Desktop: Order 3 */}
            <div className="relative w-full order-2 col-start-2 sm:order-3 sm:col-start-auto border-night-sky sm:border-l">
                <div className="flex flex-wrap items-center gap-2 min-h-[56px] md:min-h-[64px] px-3 sm:px-4 pl-10 sm:pl-16 py-2">
                    {categories.map((category, index) => (
                        <span key={index} className="inline-flex items-center gap-1 px-2 sm:px-4 py-1.5 bg-night-sky text-paper text-xs sm:text-sm rounded-full font-subheader font-medium">
                            {category}
                            {onRemoveCategory && (
                                <button onClick={(e) => { e.stopPropagation(); onRemoveCategory(index); }} className="ml-1 text-paper" aria-label={`Remove ${category}`}>
                                    <X size={14} strokeWidth={2.5} />
                                </button>
                            )}
                        </span>
                    ))}
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={categories.length === 0 ? placeholderText : ""}
                        aria-label="Search"
                        className="flex-1 min-w-[50px] sm:min-w-[200px] bg-transparent text-night-sky text-sm sm:text-base tracking-[0.02em] outline-none focus:outline-none focus:ring-0"
                    />
                </div>
                <Image
                    src="/icon/search_icon.svg"
                    alt="search"
                    width={16}
                    height={16}
                    className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 cursor-pointer"
                    style={{ width: "auto", height: "auto" }}
                    onClick={handleSearch}
                />
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-night-sky" />
        </div>
    );
}
