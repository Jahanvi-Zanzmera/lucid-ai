/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from 'react';
import { adminApi } from '@/api/admin';
import type { Artwork } from '@/api/admin';
import { publicArtApi } from '@/api/public';
import { ExtendedArtworkFilters } from '@/modules/artist/types/artwork';
import { useAuth } from '@/store/providers/auth-provider';

interface UseArtistArtworksReturn {
    artworks: Artwork[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    goToPage: (page: number) => void;
    refetch: (forceEmptyFilters?: boolean) => void;
}

// Helper to compare filters (excluding page/limit)
// Use efficient shallow comparison for better performance
function filtersEqual(a: Omit<ExtendedArtworkFilters, 'page' | 'limit'>, b: Omit<ExtendedArtworkFilters, 'page' | 'limit'>): boolean {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);

    if (keysA.length !== keysB.length) return false;

    for (const key of keysA) {
        const valA = (a as any)[key];
        const valB = (b as any)[key];

        // Handle undefined/null
        if (valA === valB) continue;
        if (valA == null || valB == null) return false;

        // For strings, direct comparison
        if (typeof valA === 'string' && typeof valB === 'string') {
            if (valA !== valB) return false;
            continue;
        }

        // For arrays (like comma-separated strings), compare as sorted strings
        if (typeof valA === 'string' || typeof valB === 'string') {
            const arrA = typeof valA === 'string' ? valA.split(',').sort().join(',') : String(valA);
            const arrB = typeof valB === 'string' ? valB.split(',').sort().join(',') : String(valB);
            if (arrA !== arrB) return false;
            continue;
        }

        // Fallback to string comparison
        if (String(valA) !== String(valB)) return false;
    }

    return true;
}

export function useArtistArtworks(baseFilters: Omit<ExtendedArtworkFilters, 'page' | 'limit'> = {}) {
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const { currentUser, isAuthenticated } = useAuth();

    const abortControllerRef = useRef<AbortController | null>(null);
    const lastFetchedKeyRef = useRef<string>('');
    const previousFiltersRef = useRef<Omit<ExtendedArtworkFilters, 'page' | 'limit'>>({});

    const PAGE_SIZE = 30;

    // Reset to page 1 when filters change (except page itself)
    useEffect(() => {
        const filtersChanged = !filtersEqual(baseFilters, previousFiltersRef.current);

        if (filtersChanged && currentPage !== 1) {
            setCurrentPage(1);
            // Clear fetch key to force refetch
            lastFetchedKeyRef.current = '';
        }

        previousFiltersRef.current = { ...baseFilters };
    }, [baseFilters, currentPage]);

    const fetchArtworks = useCallback(async (page: number, filters: Omit<ExtendedArtworkFilters, 'page' | 'limit'>, userId?: string) => {
        // Create a unique key for this fetch (page + filters + userId)
        const filterKey = JSON.stringify(filters);
        const fetchKey = `${page}_${filterKey}_${userId || ''}`;

        // Skip if we're already fetching this exact combination
        if (lastFetchedKeyRef.current === fetchKey) {
            return;
        }

        // Mark this fetch
        lastFetchedKeyRef.current = fetchKey;

        // Clear artworks immediately to prevent showing stale data
        setArtworks([]);
        setLoading(true);
        setError(null);

        try {
            // Abort previous request if it exists
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }

            // Create abort controller for cleanup
            abortControllerRef.current = new AbortController();
            const signal = abortControllerRef.current.signal;

            // Build final filters
            const finalUserId = userId ?? currentUser?.id;
            const finalFilters: ExtendedArtworkFilters = {
                ...filters,
                page,
                limit: PAGE_SIZE,
                status: 'published',
                ignoreArtistId: finalUserId, // Exclude current artist's works
                userId: finalUserId,
            };

            const publicFilters = { ...finalFilters };
            delete publicFilters.status;

            const response = isAuthenticated
                ? await adminApi.listArtworks(finalFilters)
                : await publicArtApi.listArtworks(publicFilters);

            // Check if this request was aborted before processing
            if (signal.aborted) {
                console.log('[useArtistArtworks] Request aborted, skipping state update');
                return;
            }

            // Process response if we have valid data
            if (response?.success && response.data) {
                const items = response.data.items || [];
                const newArtworks = isAuthenticated
                    ? items
                    : items.map(item => ({ ...item, isInLightbox: false }));

                // Double-check abort status before updating state
                if (!signal.aborted) {
                    setArtworks(newArtworks);

                    // Get total pages from response
                    const responseTotalPages = (response.data as any)?.totalPages;
                    if (responseTotalPages !== undefined) {
                        setTotalPages(responseTotalPages);
                    } else {
                        // Fallback: estimate total pages based on items returned
                        setTotalPages(items.length === PAGE_SIZE ? page + 1 : page);
                    }

                    console.log(`[useArtistArtworks] Fetched ${items.length} artworks for query:`, filters.q || '(no query)');
                }
            } else if (!signal.aborted) {
                setArtworks([]);
                setTotalPages(1);
            }

            // Return early if aborted and no valid response
            if (signal.aborted && (!response?.success || !response?.data)) {
                return;
            }
        } catch (err) {
            // Ignore abort errors
            if ((err as Error).name === 'AbortError' || (err as Error).name === 'AbortSignal') {
                console.log('[useArtistArtworks] Request aborted');
                // Clear the fetch key so the same query can be retried
                lastFetchedKeyRef.current = '';
                return;
            }

            const errorMessage = err instanceof Error ? err.message : 'Failed to load artworks';
            setError(errorMessage);
            console.error('[useArtistArtworks] Error fetching artworks:', err);
            setArtworks([]);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated, currentUser?.id]);

    const goToPage = useCallback((page: number) => {
        if (page >= 1 && page <= totalPages && page !== currentPage && !loading) {
            setCurrentPage(page);
        }
    }, [currentPage, totalPages, loading]);

    const refetch = useCallback((forceEmptyFilters = false) => {
        lastFetchedKeyRef.current = ''; // Reset to force refetch
        setCurrentPage(1);
        setTotalPages(1);
        const filtersToUse = forceEmptyFilters ? {} : baseFilters;
        fetchArtworks(1, filtersToUse, currentUser?.id);
    }, [fetchArtworks, baseFilters, currentUser?.id]);

    // Fetch artworks when page or filters change
    useEffect(() => {
        fetchArtworks(currentPage, baseFilters, currentUser?.id);
    }, [currentPage, baseFilters, currentUser?.id, fetchArtworks]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, []);

    return { artworks, loading, error, currentPage, totalPages, goToPage, refetch } as UseArtistArtworksReturn;
}

