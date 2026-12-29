"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { commonApi, type LightBox } from "@/api/common";
import { adminApi } from "@/api/admin";
import type { Artwork } from "@/api/admin";
import ImageGrid from "@/components/ui/image-grid";
import Loader from "@/components/ui/loader";
import { toast } from "sonner";
import { useAuth } from "@/store/providers/auth-provider";
import { Pagination } from "@/components/ui/pagination";

const PAGE_SIZE = 12;

export default function Favorites() {
    const { currentUser } = useAuth();
    const [lightboxData, setLightboxData] = useState<LightBox | null>(null);
    const [lightboxArtworkIds, setLightboxArtworkIds] = useState<string[]>([]);
    const [artworksDetails, setArtworksDetails] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const abortControllerRef = useRef<AbortController | null>(null);

    // Protection: Disable right-click context menu
    useEffect(() => {
        const handleContextMenu = (e: MouseEvent) => {
            e.preventDefault();
            return false;
        };

        const handleDragStart = (e: DragEvent) => {
            e.preventDefault();
            return false;
        };

        const handleSelectStart = (e: Event) => {
            e.preventDefault();
            return false;
        };

        // Disable keyboard shortcuts for dev tools and save
        const handleKeyDown = (e: KeyboardEvent) => {
            // Disable F12 (DevTools)
            if (e.key === 'F12') {
                e.preventDefault();
                return false;
            }

            // Disable Ctrl+Shift+I (DevTools)
            if (e.ctrlKey && e.shiftKey && e.key === 'I') {
                e.preventDefault();
                return false;
            }

            // Disable Ctrl+Shift+J (Console)
            if (e.ctrlKey && e.shiftKey && e.key === 'J') {
                e.preventDefault();
                return false;
            }

            // Disable Ctrl+Shift+C (Inspect Element)
            if (e.ctrlKey && e.shiftKey && e.key === 'C') {
                e.preventDefault();
                return false;
            }

            // Disable Ctrl+U (View Source)
            if (e.ctrlKey && e.key === 'U') {
                e.preventDefault();
                return false;
            }

            // Disable Ctrl+S (Save Page)
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                return false;
            }

            // Disable Ctrl+P (Print - can be used to save)
            if (e.ctrlKey && e.key === 'p') {
                e.preventDefault();
                return false;
            }

            // Disable Ctrl+A (Select All)
            if (e.ctrlKey && e.key === 'a') {
                e.preventDefault();
                return false;
            }
        };

        // Add event listeners
        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('dragstart', handleDragStart);
        document.addEventListener('selectstart', handleSelectStart);
        document.addEventListener('keydown', handleKeyDown);

        // Add CSS to prevent selection and dragging
        const style = document.createElement('style');
        style.id = 'dashboard-protection-styles';
        style.textContent = `
                * {
                    -webkit-user-select: none !important;
                    -moz-user-select: none !important;
                    -ms-user-select: none !important;
                    user-select: none !important;
                    -webkit-touch-callout: none !important;
                    -webkit-user-drag: none !important;
                    -khtml-user-drag: none !important;
                    -moz-user-drag: none !important;
                    -o-user-drag: none !important;
                    user-drag: none !important;
                }
                input, textarea, [contenteditable="true"], [role="textbox"] {
                    -webkit-user-select: text !important;
                    -moz-user-select: text !important;
                    -ms-user-select: text !important;
                    user-select: text !important;
                }
                img {
                    -webkit-user-select: none !important;
                    -moz-user-select: none !important;
                    -ms-user-select: none !important;
                    user-select: none !important;
                    -webkit-user-drag: none !important;
                    -khtml-user-drag: none !important;
                    -moz-user-drag: none !important;
                    -o-user-drag: none !important;
                    user-drag: none !important;
                }
            `;
        document.head.appendChild(style);

        // Cleanup
        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('dragstart', handleDragStart);
            document.removeEventListener('selectstart', handleSelectStart);
            document.removeEventListener('keydown', handleKeyDown);
            const styleElement = document.getElementById('dashboard-protection-styles');
            if (styleElement) {
                document.head.removeChild(styleElement);
            }
        };
    }, []);

    // Fetch lightbox data
    const fetchLightbox = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await commonApi.listMyLightbox();

            if (response.success && response.data) {
                const lightbox = response.data;
                setLightboxData(lightbox);

                // Extract artwork IDs from lightbox
                const artworkIds = lightbox.artworks || [];
                setLightboxArtworkIds(artworkIds);

                if (artworkIds.length > 0) {
                    // Reset pagination and start fetching
                    setCurrentPage(1);
                    setArtworksDetails([]);
                } else {
                    setArtworksDetails([]);
                    setTotalPages(1);
                }
            }
        } catch (err: unknown) {
            console.error("Error fetching lightbox:", err);
            const errorMessage = (err as { message?: string })?.message || "Failed to load favorites";
            setError(errorMessage);
            toast.error("Failed to load favorites", {
                description: errorMessage
            });
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch artwork details - get all favorited artworks
    const fetchArtworksDetails = useCallback(async (artworkIds: string[]) => {
        setLoading(true);
        setError(null);

        try {
            // Abort previous request if it exists
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }

            // Create abort controller for cleanup
            abortControllerRef.current = new AbortController();

            // Fetch ALL artworks (with a high limit to get all favorites)
            // We'll paginate client-side
            const response = await adminApi.listArtworks({
                page: 1,
                limit: 1000, // High limit to get all artworks
                status: 'published',
                userId: currentUser?.id
            });

            if (response?.success && response.data?.items) {
                // Filter to only show artworks that are in the lightbox
                const filteredArtworks = response.data.items.filter(artwork =>
                    artworkIds.includes(artwork.id)
                );

                setArtworksDetails(filteredArtworks);

                // Calculate total pages based on filtered artwork count
                const totalArtworks = filteredArtworks.length;
                const calculatedTotalPages = Math.ceil(totalArtworks / PAGE_SIZE);
                setTotalPages(calculatedTotalPages);
            } else {
                setArtworksDetails([]);
                setTotalPages(1);
            }
        } catch (err) {
            // Ignore abort errors
            if ((err as Error).name === 'AbortError') return;

            console.error("Error fetching artwork details:", err);
            setArtworksDetails([]);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    }, [currentUser?.id]);



    // Fetch lightbox on mount
    useEffect(() => {
        fetchLightbox();
    }, [fetchLightbox]);

    // Fetch artworks when lightbox IDs change (only once)
    useEffect(() => {
        if (lightboxArtworkIds.length > 0) {
            fetchArtworksDetails(lightboxArtworkIds);
        }
    }, [lightboxArtworkIds, fetchArtworksDetails]);



    // Handle page change
    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Handle removal of artwork from favorites
    const handleRemove = (artworkId: string) => {
        // Remove the artwork from the local state
        setArtworksDetails(prev => prev.filter(artwork => artwork.id !== artworkId));
        // Also remove from lightbox IDs
        setLightboxArtworkIds(prev => prev.filter(id => id !== artworkId));
    };

    // Prepare data for ImageGrid component - paginate client-side
    const { imageUrls, artworkIds, isInLightbox, assetCounts } = useMemo(() => {
        const urls: string[] = [];
        const ids: string[] = [];
        const inLightbox: boolean[] = [];
        const counts: number[] = [];

        // Calculate pagination slice
        const startIndex = (currentPage - 1) * PAGE_SIZE;
        const endIndex = startIndex + PAGE_SIZE;
        const paginatedArtworks = artworksDetails.slice(startIndex, endIndex);

        paginatedArtworks.forEach((artwork: Artwork) => {
            const primaryAsset = artwork.assets?.[artwork.primaryAssetIndex ?? 0];
            const imageUrl = primaryAsset?.url || primaryAsset?.watermarkedUrl;
            const assetCount = artwork.assets?.length ?? 0;

            if (imageUrl) {
                urls.push(imageUrl);
                ids.push(artwork.id);
                inLightbox.push(true); // All items here are in lightbox
                counts.push(assetCount);
            }
        });

        return { imageUrls: urls, artworkIds: ids, isInLightbox: inLightbox, assetCounts: counts };
    }, [artworksDetails, currentPage]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-16">
                <Loader size="lg" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
                <p className="text-red-500">Error: {error}</p>
                <button
                    onClick={fetchLightbox}
                    className="px-4 py-2 bg-night-sky text-white rounded-md hover:bg-night-sky/90 transition-colors"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (!lightboxData || artworksDetails.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4">
                    <svg
                        className="w-16 h-16 mx-auto text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                    </svg>
                </div>
                <h3 className="text-lg font-semibold text-night-sky mb-2">No favorites yet</h3>
                {/* <p className="text-gray-500 text-sm max-w-md">
                    Click the heart icon on any artwork to save it to your Favorites
                </p> */}
            </div>
        );
    }

    return (
        <div>
            <div className="mb-6">
                {/* <h2 className="text-xl font-semibold text-night-sky">
                    My Favorites ({artworksDetails.length})
                </h2> */}
                {/* <p className="text-sm text-gray-500 mt-1">
                    Artworks you've saved to your collection
                </p> */}
            </div>

            <ImageGrid
                images={imageUrls}
                artworkIds={artworkIds}
                isInLightbox={isInLightbox}
                assetCounts={assetCounts}
                className="bg-transparent"
                onRemove={handleRemove}
            />

            {/* Pagination */}
            {totalPages > 1 && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                />
            )}
        </div>
    );
}

