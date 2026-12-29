/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '@/api/admin';
import type { Artwork, ArtworkFilters } from '@/api/admin';
import { useAuth } from '@/store/providers/auth-provider';

export function useArtworks(filters: ArtworkFilters = {}) {
    const { currentUser } = useAuth();
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });

    const fetchArtworks = useCallback(async (newFilters?: Partial<ArtworkFilters>) => {
        setLoading(true);
        setError(null);

        try {
            const currentFilters = { ...filters, ...newFilters, userId: currentUser?.id };
            const response = await adminApi.listArtworks(currentFilters);

            if (response.success) {
                setArtworks(response.data.items);
                setPagination({
                    page: response.data.page,
                    limit: response.data.limit,
                    total: response.data.total,
                    totalPages: response.data.totalPages,
                });
            } else {
                throw new Error(response.message || 'Failed to fetch artworks');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error fetching artworks:', err);
        } finally {
            setLoading(false);
        }
    }, [filters, currentUser?.id]);

    useEffect(() => {
        fetchArtworks();
    }, [fetchArtworks]);

    const refetch = () => {
        fetchArtworks();
    };

    const updateFilters = (newFilters: Partial<ArtworkFilters>) => {
        fetchArtworks(newFilters);
    };

    return {
        artworks,
        loading,
        error,
        pagination,
        refetch,
        updateFilters,
    };
}

export function useArtworkActions() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const performAction = async (action: () => Promise<any>) => {
        setLoading(true);
        setError(null);

        try {
            const result = await action();
            return result;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error performing artwork action:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = (artworkId: string, status: string) =>
        performAction(() => adminApi.bulkUpdateArtworks([artworkId], status));

    const getArtwork = (artworkId: string) =>
        performAction(() => adminApi.getArtworkById(artworkId));

    return {
        loading,
        error,
        updateStatus,
        getArtwork,
    };
}
