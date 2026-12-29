"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { publicArtApi } from "@/api/public";
import { User } from "@/api/admin/types";
import Loader from "@/components/ui/loader";
import { toast } from "sonner";
import Link from "next/link";
import { Pagination } from "@/components/ui/pagination";
import {
    Select,
    SelectContent,
    SelectItem,
    TangerinePlaceholderSelectTrigger,
    TangerinePlaceholderSelectValue,
} from "@/components/ui/select";
import SearchableCountrySelect from "@/components/ui/searchable-country-select";
import BlockMarquee from "@/modules/home/components/block-marquee";
import Image from "next/image";

type CreatorItem = {
    id: string;
    src?: string | null;
    name: string;
    profileUrl?: string;
    featuredImageUrl?: string;
    location?: string;
    isVerified?: boolean;
    createdAt?: string;
};

const PAGE_SIZE = 15;

export default function FindCreator() {
    // API data states
    const [allCreators, setAllCreators] = useState<CreatorItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const abortControllerRef = useRef<AbortController | null>(null);

    // Filter states
    const [selectedLocation, setSelectedLocation] = useState<string>("");
    const [sortBy, setSortBy] = useState<string>("newest");
    const [popularFilter, setPopularFilter] = useState<string>("");

    // Map frontend sortBy to backend sortBy and sortOrder
    const getBackendSortParams = useCallback((sortBy: string) => {
        switch (sortBy) {
            case "newest":
                return { sortBy: "createdAt", sortOrder: "desc" as const };
            case "oldest":
                return { sortBy: "createdAt", sortOrder: "asc" as const };
            case "name-asc":
                return { sortBy: "username", sortOrder: "asc" as const };
            case "name-desc":
                // Z-A: descending order (z, y, x... a)
                return { sortBy: "username", sortOrder: "desc" as const };
            default:
                return { sortBy: "createdAt", sortOrder: "desc" as const };
        }
    }, []);

    // Fetch artists from API
    const fetchArtists = useCallback(async (page: number) => {
        setIsLoading(true);
        setError(null);

        try {
            // Abort previous request if it exists
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }

            // Create abort controller for cleanup
            abortControllerRef.current = new AbortController();

            // Get sort parameters
            const sortParams = getBackendSortParams(sortBy);

            // Prepare API parameters - API will handle filtering and sorting
            const response = await publicArtApi.listArtists({
                page,
                limit: PAGE_SIZE,
                sortBy: sortParams.sortBy,
                sortOrder: sortParams.sortOrder,
                popular: popularFilter === "popular" ? true : undefined,
                location: selectedLocation || undefined,
            });

            console.log("response ==", response);

            if (response.success && response.data?.items) {
                const artistsData: CreatorItem[] = response.data.items.map((artist: User & { location?: string }) => ({
                    id: artist.id,
                    src: artist.featuredImageUrl,
                    name: artist.username,
                    profileUrl: `/artist/profile/${artist.id}`,
                    location: artist.location || undefined,
                    isVerified: artist.isVerified,
                    createdAt: artist.createdAt
                }));

                setAllCreators(artistsData);
                setTotalPages(response.data.totalPages || 1);
            } else {
                setError("Failed to load artists");
                toast.error("Failed to load creators");
                setAllCreators([]);
                setTotalPages(1);
            }
        } catch (err: unknown) {
            // Ignore abort errors
            if ((err as Error).name === 'AbortError') return;

            console.error("Error fetching artists:", err);
            const errorMessage = err instanceof Error ? err.message : "Failed to load artists";
            setError(errorMessage);
            toast.error(errorMessage);
            setAllCreators([]);
            setTotalPages(1);
        } finally {
            setIsLoading(false);
        }
    }, [sortBy, popularFilter, selectedLocation, getBackendSortParams]);

    // Track previous values to detect what changed
    const prevValuesRef = useRef({
        currentPage,
        selectedLocation,
        popularFilter,
        sortBy
    });
    const isInitialMountRef = useRef(true);

    // Fetch data when page or filters change
    useEffect(() => {
        const prev = prevValuesRef.current;

        // Check if any filter has changed
        const filtersChanged =
            prev.selectedLocation !== selectedLocation ||
            prev.popularFilter !== popularFilter ||
            prev.sortBy !== sortBy;

        // Check if page changed
        const pageChanged = prev.currentPage !== currentPage;

        // If filters changed, fetch current page with new filters (don't reset page)
        if (filtersChanged) {
            prevValuesRef.current = {
                currentPage,
                selectedLocation,
                popularFilter,
                sortBy
            };
            isInitialMountRef.current = false;
            // Fetch current page with new filters
            fetchArtists(currentPage);
        }
        // If only page changed (and filters didn't), fetch with new page
        else if (pageChanged) {
            prevValuesRef.current = {
                currentPage,
                selectedLocation,
                popularFilter,
                sortBy
            };
            isInitialMountRef.current = false;
            fetchArtists(currentPage);
        }
        // On initial mount, fetch with current values
        else if (isInitialMountRef.current) {
            prevValuesRef.current = {
                currentPage,
                selectedLocation,
                popularFilter,
                sortBy
            };
            isInitialMountRef.current = false;
            fetchArtists(currentPage);
        }
        // Otherwise, just update ref without fetching
        else {
            prevValuesRef.current = {
                currentPage,
                selectedLocation,
                popularFilter,
                sortBy
            };
        }

        // Cleanup function
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [currentPage, selectedLocation, popularFilter, sortBy, fetchArtists]);

    // Scroll to top when page changes
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [currentPage]);

    // Handle page change
    const goToPage = useCallback((page: number) => {
        setCurrentPage(page);
    }, []);

    // Reset all filters
    const handleResetFilters = () => {
        setSelectedLocation("");
        setSortBy("newest");
        setPopularFilter("");
        setCurrentPage(1);
    };

    return (
        <div className="min-h-screen bg-tangerine">
            {/* Hero Section with BlockMarquee */}
            <BlockMarquee title="FIND CREATORS" />

            {/* filters section */}
            <section className="relative bg-paper overflow-visible py-12 sm:py-16 md:py-20">
                <div className="relative z-10 flex flex-col justify-center max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8 lg:px-12">
                    <p className="text-center mb-8 sm:mb-10 md:mb-12 mx-auto leading-relaxed text-base sm:text-lg md:text-xl lg:text-2xl uppercase pb-6 sm:pb-8  font-subheader text-black font-normal " >
                        Our global network of brilliant artists are ready to make your next project shine.
                    </p>

                    <div className="flex flex-col sm:flex-row flex-wrap gap-4 sm:gap-6 w-full justify-between items-center">
                        {/* Location Filter with Search */}
                        <div className="w-full sm:flex-1">
                            <SearchableCountrySelect
                                value={selectedLocation}
                                onValueChange={setSelectedLocation}
                                placeholder="LOCATION"
                                className="font-subheader"
                            />
                        </div>

                        {/* Sort By Filter */}
                        <div className="w-full sm:flex-1">
                            <Select value={sortBy} onValueChange={setSortBy}>
                                <TangerinePlaceholderSelectTrigger className="w-full bg-paper border-[1px] border-tangerine hover:border-tangerine text-tangerine uppercase tracking-wide text-sm font-medium rounded-md font-subheader">
                                    <TangerinePlaceholderSelectValue
                                        placeholder="SORT BY"
                                    />
                                </TangerinePlaceholderSelectTrigger>
                                <SelectContent>
                                    <SelectItem value="newest">Newest First</SelectItem>
                                    <SelectItem value="oldest">Oldest First</SelectItem>
                                    <SelectItem value="name-asc">Name A-Z</SelectItem>
                                    <SelectItem value="name-desc">Name Z-A</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Popular Artists Filter */}
                        <div className="w-full sm:flex-1">
                            <Select value={popularFilter} onValueChange={setPopularFilter}>
                                <TangerinePlaceholderSelectTrigger className="w-full bg-paper border-[1px] border-tangerine hover:border-tangerine text-tangerine uppercase tracking-wide text-sm font-medium rounded-md font-subheader">
                                    <TangerinePlaceholderSelectValue
                                        placeholder="POPULAR ARTISTS"
                                    />
                                </TangerinePlaceholderSelectTrigger>
                                <SelectContent>
                                    <SelectItem value="popular">Popular Artists</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Reset Filters */}
                        <div className="w-full sm:flex-1">
                            <button
                                onClick={handleResetFilters}
                                className="w-full px-6 sm:px-8 py-2.5 sm:py-3 border border-tangerine text-tangerine rounded-md hover:bg-tangerine hover:text-white transition-colors uppercase tracking-wide text-sm font-medium bg-paper font-subheader"
                            >
                                RESET ALL
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Creators Grid Section */}
            <section className="bg-paper py-6 sm:py-6 md:py-8">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8 lg:px-12">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-12 sm:py-16 md:py-20">
                            <Loader />
                        </div>
                    ) : error ? (
                        <div className="flex items-center justify-center py-12 sm:py-16 md:py-20">
                            <p className="text-red-500 text-center">{error}</p>
                        </div>
                    ) : allCreators.length === 0 ? (
                        <div className="flex items-center justify-center py-12 sm:py-16 md:py-20">
                            <p className="text-tangerine text-base font-medium text-center">No creators found</p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6 justify-items-center">
                                {allCreators.map((creator) => (
                                    <Link
                                        key={creator.id}
                                        href={creator.profileUrl || `#`}
                                        className="group cursor-pointer w-full max-w-[300px]"
                                    >
                                        <div className="relative overflow-hidden mb-3 bg-paper shadow-sm  aspect-[300/242] w-full">
                                            {creator.src ? (
                                                <>
                                                    <Image
                                                        src={creator.src || ''}
                                                        alt={creator.name}
                                                        fill
                                                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                                                        unoptimized
                                                        onError={(e) => {
                                                            const target = e.target as HTMLImageElement;
                                                            target.style.display = 'none';
                                                            const fallback = target.parentElement?.querySelector('.fallback') as HTMLElement | null;
                                                            if (fallback) fallback.classList.remove('hidden');
                                                        }}
                                                    />
                                                    <div className="fallback hidden absolute inset-0 flex items-center justify-center bg-mercury text-grey text-sm font-medium">
                                                        No profile image found
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="absolute inset-0 flex items-center justify-center bg-mercury text-grey text-sm font-medium">
                                                    No profile image found
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 px-1">
                                            <div className="w-2.5 h-2.5 rounded-full bg-night-sky flex-shrink-0"></div>
                                            <p className="text-night-sky text-sm font-medium  truncate">{creator.name}</p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="mt-8 sm:mt-12">
                                    <Pagination
                                        currentPage={currentPage}
                                        totalPages={totalPages}
                                        onPageChange={goToPage}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </section>
        </div>
    );
}

