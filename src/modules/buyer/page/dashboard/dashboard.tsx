/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useMemo, useState, useCallback, useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import ImageGrid from "@/components/ui/image-grid";
import DashboardLayout from "@/modules/buyer/page/dashboard/dashboard-layout";
import { useBuyerArtworks } from "@/modules/buyer/hooks/use-artworks";
import Loader from "@/components/ui/loader";
import { Pagination } from "@/components/ui/pagination";
import type { Artwork, ArtworkFilters } from "@/api/admin";
import type { FilterValues } from "@/components/navigation/sidebar/RefineSidebar";
import { getDisplayAssetUrl, getTotalAssets } from "@/utils/artwork-helpers";
import CategoryGrid from "@/components/composed/category-grid/CategoryGrid";

export default function BuyerDashboard() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [searchQuery, setSearchQuery] = useState("");
    const [filters, setFilters] = useState<FilterValues>({});
    const [isInitialized, setIsInitialized] = useState(false);
    const [sidebarResetKey, setSidebarResetKey] = useState(0);

    // Initialize from URL params on mount
    useEffect(() => {
        const q = searchParams.get("q");
        const sortBy = searchParams.get("sortBy");
        const categories = searchParams.get("categories");
        const style = searchParams.get("style");
        const mood = searchParams.get("mood");
        const orientation = searchParams.get("orientation");
        const license = searchParams.get("license");
        const model = searchParams.get("model");
        const mediaType = searchParams.get("mediaType");

        if (q !== null) setSearchQuery(q || "");

        const initialFilters: FilterValues = {};
        if (sortBy) initialFilters.sortBy = sortBy;
        if (categories) initialFilters.categories = categories.split(",");
        if (style) initialFilters.style = style.split(",");
        if (mood) initialFilters.mood = mood.split(",");
        if (orientation) initialFilters.orientation = orientation.split(",");
        if (license) initialFilters.licenseType = license.split(",");
        if (model) initialFilters.model = model.split(",");
        if (mediaType) initialFilters.mediaType = mediaType;

        setFilters(initialFilters);
        setIsInitialized(true);
    }, [searchParams]);

    // Build API filters from search and sidebar filters (remove limit for pagination handling in hook)
    // Use stable serialization to prevent unnecessary re-renders
    const apiFilters = useMemo(() => {
        const filterObj: ArtworkFilters = {};

        const trimmedQuery = searchQuery.trim();
        if (trimmedQuery) {
            filterObj.q = trimmedQuery;
        }
        if (filters.sortBy) {
            filterObj.sortBy = filters.sortBy;
        }
        const categoriesStr = filters.categories?.length ? filters.categories.join(',') : undefined;
        if (categoriesStr) {
            filterObj.categories = categoriesStr;
        }
        const styleStr = filters.style?.length ? filters.style.join(',') : undefined;
        if (styleStr) {
            filterObj.style = styleStr;
        }
        const moodStr = filters.mood?.length ? filters.mood.join(',') : undefined;
        if (moodStr) {
            filterObj.mood = moodStr;
        }
        const orientationStr = filters.orientation?.length ? filters.orientation.join(',') : undefined;
        if (orientationStr) {
            filterObj.orientation = orientationStr;
        }
        const licenseStr = filters.licenseType?.length ? filters.licenseType.join(',') : undefined;
        if (licenseStr) {
            filterObj.license = licenseStr;
        }
        const modelStr = filters.model?.length ? filters.model.join(',') : undefined;
        if (modelStr) {
            filterObj.model = modelStr;
        }
        // Add media type filter to API call
        if (filters.mediaType && filters.mediaType !== 'all media' && filters.mediaType !== 'all') {
            filterObj.mediaType = filters.mediaType;
        }

        console.log('[Dashboard] API Filters updated:', filterObj);
        return filterObj;
    }, [searchQuery, filters.sortBy, filters.categories, filters.style, filters.mood, filters.orientation, filters.licenseType, filters.model, filters.mediaType]);

    const { artworks, loading, error, currentPage, totalPages, goToPage, refetch } = useBuyerArtworks(apiFilters);

    // Scroll to top when page changes
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [currentPage]);

    // Update URL when search or filters change (only if still on dashboard)
    // Debounced to prevent rapid URL updates
    useEffect(() => {
        if (!isInitialized) return;
        // Only update URL if we're still on the dashboard page
        if (pathname !== "/buyer/dashboard") return;

        const timeoutId = setTimeout(() => {
            const params = new URLSearchParams();
            if (searchQuery.trim()) {
                params.set("q", searchQuery.trim());
            }
            if (filters.sortBy) {
                params.set("sortBy", filters.sortBy);
            }
            if (filters.categories && filters.categories.length > 0) {
                params.set("categories", filters.categories.join(","));
            }
            if (filters.style && filters.style.length > 0) {
                params.set("style", filters.style.join(","));
            }
            if (filters.mood && filters.mood.length > 0) {
                params.set("mood", filters.mood.join(","));
            }
            if (filters.orientation && filters.orientation.length > 0) {
                params.set("orientation", filters.orientation.join(","));
            }
            if (filters.licenseType && filters.licenseType.length > 0) {
                params.set("license", filters.licenseType.join(","));
            }
            if (filters.model && filters.model.length > 0) {
                params.set("model", filters.model.join(","));
            }
            if (filters.mediaType && filters.mediaType !== "all media") {
                params.set("mediaType", filters.mediaType);
            }

            const queryString = params.toString();
            const newUrl = queryString ? `${pathname}?${queryString}` : pathname;
            const currentUrl = window.location.pathname + window.location.search;
            // Only update if URL actually changed
            if (newUrl !== currentUrl) {
                router.replace(newUrl);
            }
        }, 100); // 100ms debounce (reduced from 300ms for faster URL sync)

        return () => clearTimeout(timeoutId);
    }, [searchQuery, filters, isInitialized, pathname, router]);

    // Handle search
    const handleSearch = useCallback((query: string) => {
        console.log('[Dashboard] handleSearch called with query:', query);
        setSearchQuery(query);
    }, []);

    // Handle filter changes
    const handleFilterChange = useCallback((newFilters: FilterValues) => {
        const hadFilters = !!(
            filters.sortBy ||
            filters.categories?.length ||
            filters.style?.length ||
            filters.mood?.length ||
            filters.orientation?.length ||
            filters.licenseType?.length ||
            filters.model?.length
        );
        const hasFilters = !!(
            newFilters.sortBy ||
            newFilters.categories?.length ||
            newFilters.style?.length ||
            newFilters.mood?.length ||
            newFilters.orientation?.length ||
            newFilters.licenseType?.length ||
            newFilters.model?.length
        );

        // Preserve mediaType when updating filters from sidebar
        // This prevents losing the mediaType filter when RefineSidebar updates
        setFilters(prev => ({
            ...newFilters,
            mediaType: prev.mediaType // Preserve mediaType from previous state
        }));

        // If filters were cleared (had filters but now don't), force refetch to reset pagination
        if (hadFilters && !hasFilters) {
            setTimeout(() => {
                refetch(true);
            }, 100);
        }
    }, [filters, refetch]);

    // Handle category selection from CategoryGrid
    // Clicking a category:
    // - Clears the search query
    // - Clears all other filters
    // - Applies only the selected category so that the query is triggered
    //   and the corresponding images are displayed.
    const handleCategorySelect = useCallback((categoryId: string) => {
        setSearchQuery("");
        setFilters({
            sortBy: undefined,
            orientation: [],
            licenseType: [],
            categories: [categoryId],
            style: [],
            mood: [],
            mediaType: undefined,
            model: [],
        });
        // Reset sidebar filters to reflect the cleared state plus the selected category
        setSidebarResetKey(prev => prev + 1);
    }, []);

    // Handle category removal from search bar
    const handleRemoveCategory = useCallback((index: number) => {
        setFilters(prev => {
            const newCategories = prev.categories?.filter((_, i) => i !== index) || [];
            return {
                ...prev,
                categories: newCategories.length > 0 ? newCategories : undefined,
            };
        });
    }, []);

    // Handle media type filter changes from search bar dropdown
    const handleFilterTypeChange = useCallback((type: string) => {
        // Treat mediaType as a regular filter - always apply if not 'all media'
        setFilters(prev => ({ ...prev, mediaType: type }));
        // The apiFilters useMemo will update, which triggers the hook's useEffect to refetch
    }, []);

    // Extract primary asset URLs, artwork IDs, lightbox status, and asset counts
    // Media type filtering is now handled by the API
    const { imageUrls, artworkIds, isInLightbox, assetCounts } = useMemo(() => {
        // If loading, return empty arrays to prevent showing stale data
        if (loading) {
            return { imageUrls: [], artworkIds: [], isInLightbox: [], assetCounts: [] };
        }

        const urls: string[] = [];
        const ids: string[] = [];
        const inLightbox: boolean[] = [];
        const counts: number[] = [];

        artworks.forEach((artwork: Artwork) => {
            // Get primary asset URL using helper function
            const imageUrl = getDisplayAssetUrl(artwork);
            const assetCount = getTotalAssets(artwork);

            if (imageUrl) {
                urls.push(imageUrl);
                ids.push(artwork.id);
                inLightbox.push(artwork.isInLightbox || false);
                counts.push(assetCount);
            } else {
                // Debug: log when asset URL is missing
                console.warn('[Dashboard] Missing asset URL for artwork:', {
                    id: artwork.id,
                    hasAssets: !!artwork.assets,
                    assetsLength: artwork.assets?.length,
                    primaryAssetIndex: artwork.primaryAssetIndex,
                    firstAsset: artwork.assets?.[0]
                });
            }
        });

        console.log(`[Dashboard] Extracted ${urls.length} image URLs from ${artworks.length} artworks`);
        return { imageUrls: urls, artworkIds: ids, isInLightbox: inLightbox, assetCounts: counts };
    }, [artworks, loading]);


    // Check if there are active search or filters
    const hasActiveSearchOrFilters = useMemo(() => {
        return !!(
            searchQuery.trim() ||
            filters.sortBy ||
            filters.categories?.length ||
            filters.style?.length ||
            filters.mood?.length ||
            filters.orientation?.length ||
            filters.licenseType?.length ||
            (filters.mediaType && filters.mediaType !== 'all media')
        );
    }, [searchQuery, filters]);

    // For the category grid:
    // - Grid should be visible only when there are NO search terms or filters,
    //   including categories. Once a category is selected, we hide the grid
    //   and show the filtered results instead.
    const hasSearchOrNonCategoryFilters = useMemo(() => {
        return !!(
            searchQuery.trim() ||
            filters.sortBy ||
            filters.categories?.length ||
            filters.style?.length ||
            filters.mood?.length ||
            filters.orientation?.length ||
            filters.licenseType?.length ||
            (filters.mediaType && filters.mediaType !== 'all media')
        );
    }, [searchQuery, filters]);

    // Show grid when: not loading/error and no search/other filters.
    // If categories are selected, the grid will still render but only those
    // categories (passed via props) will be shown.
    const shouldShowCategoryGrid = useMemo(() => {
        return !loading && !error && !hasSearchOrNonCategoryFilters;
    }, [loading, error, hasSearchOrNonCategoryFilters]);

    // Handle clearing search and filters
    const handleClearSearch = useCallback(() => {
        setSearchQuery("");
        // Explicitly clear all filter properties including mediaType
        setFilters({
            sortBy: undefined,
            orientation: [],
            licenseType: [],
            categories: [],
            style: [],
            mood: [],
            mediaType: undefined
        });
        setSidebarResetKey(prev => prev + 1); // Force RefineSidebar to reset
        router.push(pathname);
        // The apiFilters will update to empty, which will trigger the hook's useEffect to refetch automatically
    }, [router, pathname]);

    // Protection: Disable right-click context menu
    // useEffect(() => {
    //     const handleContextMenu = (e: MouseEvent) => {
    //         e.preventDefault();
    //         return false;
    //     };

    //     const handleDragStart = (e: DragEvent) => {
    //         e.preventDefault();
    //         return false;
    //     };

    //     const handleSelectStart = (e: Event) => {
    //         e.preventDefault();
    //         return false;
    //     };

    //     // Disable keyboard shortcuts for dev tools and save
    //     const handleKeyDown = (e: KeyboardEvent) => {
    //         // Disable F12 (DevTools)
    //         if (e.key === 'F12') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+Shift+I (DevTools)
    //         if (e.ctrlKey && e.shiftKey && e.key === 'I') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+Shift+J (Console)
    //         if (e.ctrlKey && e.shiftKey && e.key === 'J') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+Shift+C (Inspect Element)
    //         if (e.ctrlKey && e.shiftKey && e.key === 'C') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+U (View Source)
    //         if (e.ctrlKey && e.key === 'U') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+S (Save Page)
    //         if (e.ctrlKey && e.key === 's') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+P (Print - can be used to save)
    //         if (e.ctrlKey && e.key === 'p') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+A (Select All)
    //         if (e.ctrlKey && e.key === 'a') {
    //             e.preventDefault();
    //             return false;
    //         }
    //     };

    //     // Add event listeners
    //     document.addEventListener('contextmenu', handleContextMenu);
    //     document.addEventListener('dragstart', handleDragStart);
    //     document.addEventListener('selectstart', handleSelectStart);
    //     document.addEventListener('keydown', handleKeyDown);

    //     // Add CSS to prevent selection and dragging
    //     const style = document.createElement('style');
    //     style.id = 'dashboard-protection-styles';
    //     style.textContent = `
    //         * {
    //             -webkit-user-select: none !important;
    //             -moz-user-select: none !important;
    //             -ms-user-select: none !important;
    //             user-select: none !important;
    //             -webkit-touch-callout: none !important;
    //             -webkit-user-drag: none !important;
    //             -khtml-user-drag: none !important;
    //             -moz-user-drag: none !important;
    //             -o-user-drag: none !important;
    //             user-drag: none !important;
    //         }
    //         input, textarea, [contenteditable="true"], [role="textbox"] {
    //             -webkit-user-select: text !important;
    //             -moz-user-select: text !important;
    //             -ms-user-select: text !important;
    //             user-select: text !important;
    //         }
    //         img {
    //             -webkit-user-select: none !important;
    //             -moz-user-select: none !important;
    //             -ms-user-select: none !important;
    //             user-select: none !important;
    //             -webkit-user-drag: none !important;
    //             -khtml-user-drag: none !important;
    //             -moz-user-drag: none !important;
    //             -o-user-drag: none !important;
    //             user-drag: none !important;
    //         }
    //     `;
    //     document.head.appendChild(style);

    //     // Cleanup
    //     return () => {
    //         document.removeEventListener('contextmenu', handleContextMenu);
    //         document.removeEventListener('dragstart', handleDragStart);
    //         document.removeEventListener('selectstart', handleSelectStart);
    //         document.removeEventListener('keydown', handleKeyDown);
    //         const styleElement = document.getElementById('dashboard-protection-styles');
    //         if (styleElement) {
    //             document.head.removeChild(styleElement);
    //         }
    //     };
    // }, []);

    return (
        <DashboardLayout
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
            onFilterTypeChange={handleFilterTypeChange}
            searchValue={searchQuery}
            sidebarResetKey={sidebarResetKey}
            currentFilters={filters}
            categories={filters.categories || []}
            onRemoveCategory={handleRemoveCategory}
        >
            <motion.div
                className="px-6 sm:px-12 py-8"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
                {/* Search Results Header - Show when there are active search/filters */}
                {hasActiveSearchOrFilters && (
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-medium text-night-sky">
                                {searchQuery.trim() ? `Search results for "${searchQuery}"` : "Filtered results"}
                            </h2>
                            {/* <p className="text-sm text-gray-600 mt-1">
                                {!loading && !error && `${artworks.length} ${artworks.length === 1 ? 'artwork' : 'artworks'} found`}
                            </p> */}
                        </div>
                        {/* Only show "Back to all artworks" link if there are results */}
                        {/* {imageUrls.length > 0 && (
                            <Link
                                href={pathname}
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleClearSearch();
                                }}
                                className="text-sm text-black-500 underline hover:text-black-700"
                            >
                                Back to all artworks
                            </Link>
                        )} */}
                    </div>
                )}
                {loading && (
                    <div className="flex justify-center items-center py-12">
                        <Loader size="lg" />
                    </div>
                )}

                {error && (
                    <div className="text-center py-8">
                        <p className="text-red-500">Error: {error}</p>
                    </div>
                )}

                {/* Category Grid - Show when no categories are selected and no active filters/search */}
                {shouldShowCategoryGrid && (
                    <div className="w-full">
                        <CategoryGrid
                            onCategorySelect={handleCategorySelect}
                            categories={filters.categories}
                        />
                    </div>
                )}

                {!loading && !error && !shouldShowCategoryGrid && imageUrls.length > 0 && (
                    <>
                        <ImageGrid
                            images={imageUrls}
                            artworkIds={artworkIds}
                            isInLightbox={isInLightbox}
                            assetCounts={assetCounts}
                        />
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={goToPage}
                        />
                    </>
                )}

                {/* Show CategoryGrid when no results found */}
                {!loading && !error && !shouldShowCategoryGrid && imageUrls.length === 0 && (
                    <div className="w-full">
                        <div className="flex justify-center items-center min-h-[300px]">
                            <p className="text-night-sky text-lg">No results.</p>
                        </div>
                       <div className="text-left pb-2 border-b border-gray-400">
                            <p className="text-night-sky text-lg ">Browse Categories</p>
                        </div>
                        <CategoryGrid
                            onCategorySelect={handleCategorySelect}
                            categories={filters.categories}
                        />
                    </div>
                )}
            </motion.div>
        </DashboardLayout>
    );
}