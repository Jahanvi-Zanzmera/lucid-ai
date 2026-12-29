/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { artistApi } from "@/api/artist";
import { dedupeArtworks, deriveProjectIds } from "./projects-grid.helpers";
import { useAuth } from "@/store/providers/auth-provider";

const PAGE_SIZE_ARTWORKS = 50;
const PAGE_SIZE_PROJECTS = 50;

interface UseArtworksReturn {
    allAssets: any[];
    uniqueArtworks: any[];
    loading: boolean;
    error: string | null;
    hasMore: boolean;
    isLoadingMore: boolean;
    loadMore: () => void;
}

export const useArtworks = (artistId?: string): UseArtworksReturn => {
    const { currentUser } = useAuth();
    const [artworks, setArtworks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const abortControllerRef = useRef<AbortController | null>(null);
    const isLoadingMoreRef = useRef<boolean>(false);

    const fetchArtworks = useCallback(async (page: number, isLoadMore = false) => {
        // Prevent duplicate loadMore calls
        if (isLoadMore && isLoadingMoreRef.current) {
            return;
        }

        const setLoadingState = isLoadMore ? setIsLoadingMore : setLoading;
        if (isLoadMore) isLoadingMoreRef.current = true;
        setLoadingState(true);
        if (!isLoadMore) setError(null);

        try {
            // Abort previous request if it exists
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }

            // Create abort controller for cleanup
            abortControllerRef.current = new AbortController();

            // Always provide artistId: use provided artistId or fall back to current user's ID
            const effectiveArtistId = artistId || currentUser?.id;
            // Only filter by published status when viewing another artist's profile
            // When viewing own profile, show all artworks (draft, published, archived)
            const isOtherArtist = !!artistId;

            const response = await artistApi.getArtworks({
                artistId: effectiveArtistId,
                ...(isOtherArtist ? { status: "published" } : {}),
                page,
                limit: PAGE_SIZE_ARTWORKS
            });

            if (response?.success && response.data) {
                const items = response.data.items || [];
                const newArtworks = items;

                if (isLoadMore) {
                    setArtworks(prev => [...prev, ...newArtworks]);
                } else {
                    setArtworks(newArtworks);
                }

                // Determine if there's more data
                setHasMore(items.length === PAGE_SIZE_ARTWORKS && (response.data.totalPages || 0) > page);
            } else {
                setHasMore(false);
            }
        } catch (err) {
            // Ignore abort errors
            if ((err as Error).name === 'AbortError') return;

            const errorMessage = err instanceof Error ? err.message : 'Failed to load artworks';
            setError(errorMessage);
            console.error('Error fetching artworks:', err);
            setHasMore(false);
        } finally {
            setLoadingState(false);
            if (isLoadMore) isLoadingMoreRef.current = false;
        }
    }, [artistId, currentUser?.id]);

    const loadMore = useCallback(() => {
        if (hasMore && !isLoadingMore && !loading) {
            setCurrentPage(prev => prev + 1);
        }
    }, [hasMore, isLoadingMore, loading]);

    // Reset and fetch initial data when artistId or currentUser changes
    useEffect(() => {
        setCurrentPage(1);
        setArtworks([]);
        setHasMore(true);
        isLoadingMoreRef.current = false;
        fetchArtworks(1, false);

        // Cleanup function
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [artistId, currentUser?.id, fetchArtworks]);

    // Load next page when currentPage changes (for loadMore)
    useEffect(() => {
        if (currentPage > 1 && !isLoadingMoreRef.current) {
            fetchArtworks(currentPage, true);
        }
    }, [currentPage, fetchArtworks]);

    const { allAssets, uniqueArtworks } = useMemo(() => {
        if (!artworks.length) return { allAssets: [], uniqueArtworks: [] };
        return { allAssets: artworks, uniqueArtworks: dedupeArtworks(artworks) };
    }, [artworks]);

    return { allAssets, uniqueArtworks, loading, error, hasMore, isLoadingMore, loadMore };
};

interface UseProjectsDataReturn {
    projects: any[];
    projectIds: Set<string>;
    loading: boolean;
    error: string | null;
    hasMore: boolean;
    isLoadingMore: boolean;
    loadMore: () => void;
}

export const useProjectsData = (artistId?: string): UseProjectsDataReturn => {
    const { currentUser } = useAuth();
    const [projects, setProjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const abortControllerRef = useRef<AbortController | null>(null);
    const isLoadingMoreRef = useRef<boolean>(false);

    const fetchProjects = useCallback(async (page: number, isLoadMore = false) => {
        // Prevent duplicate loadMore calls
        if (isLoadMore && isLoadingMoreRef.current) {
            return;
        }

        const setLoadingState = isLoadMore ? setIsLoadingMore : setLoading;
        if (isLoadMore) isLoadingMoreRef.current = true;
        setLoadingState(true);
        if (!isLoadMore) setError(null);

        try {
            // Abort previous request if it exists
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }

            // Create abort controller for cleanup
            abortControllerRef.current = new AbortController();

            // Use provided artistId, or fall back to current user's ID
            const effectiveArtistId = artistId || currentUser?.id;
            // Only filter by published status when viewing another artist's profile
            // When viewing own profile, show all projects (draft, published, archived)
            const isOtherArtist = !!artistId;

            const response = await artistApi.getProjects({
                page,
                limit: PAGE_SIZE_PROJECTS,
                artistId: effectiveArtistId,
                ...(isOtherArtist ? { status: "published" } : {})
            } as any); // Type assertion needed as API types may not include page param

            if (response?.success && response.data) {
                const items = response.data.items || [];
                const newProjects = items;

                if (isLoadMore) {
                    setProjects(prev => [...prev, ...newProjects]);
                } else {
                    setProjects(newProjects);
                }

                // Determine if there's more data
                // Check if totalPages exists, otherwise use items length to determine
                const totalPages = (response.data as any).totalPages;
                if (totalPages !== undefined) {
                    setHasMore(items.length === PAGE_SIZE_PROJECTS && totalPages > page);
                } else {
                    // Fallback: if we got a full page, assume there might be more
                    setHasMore(items.length === PAGE_SIZE_PROJECTS);
                }
            } else {
                setHasMore(false);
            }
        } catch (err) {
            // Ignore abort errors
            if ((err as Error).name === 'AbortError') return;

            const errorMessage = err instanceof Error ? err.message : 'Failed to load projects';
            setError(errorMessage);
            console.error('Error fetching projects:', err);
            setHasMore(false);
        } finally {
            setLoadingState(false);
            if (isLoadMore) isLoadingMoreRef.current = false;
        }
    }, [artistId, currentUser?.id]);

    const loadMore = useCallback(() => {
        if (hasMore && !isLoadingMore && !loading) {
            setCurrentPage(prev => prev + 1);
        }
    }, [hasMore, isLoadingMore, loading]);

    // Reset and fetch initial data when artistId changes
    useEffect(() => {
        setCurrentPage(1);
        setProjects([]);
        setHasMore(true);
        isLoadingMoreRef.current = false;
        fetchProjects(1, false);

        // Cleanup function
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [artistId, currentUser?.id, fetchProjects]);

    // Load next page when currentPage changes (for loadMore)
    useEffect(() => {
        if (currentPage > 1 && !isLoadingMoreRef.current) {
            fetchProjects(currentPage, true);
        }
    }, [currentPage, fetchProjects]);

    const projectIds = useMemo(() => {
        return deriveProjectIds(projects);
    }, [projects]);

    return { projects, projectIds, loading, error, hasMore, isLoadingMore, loadMore };
};

