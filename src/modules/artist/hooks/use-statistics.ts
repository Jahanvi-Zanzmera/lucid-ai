/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import { commonApi } from '@/api/common';
import type { ArtistStatistics } from '@/api/common';

export function useStatistics() {
    const [stats, setStats] = useState<ArtistStatistics | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchStatistics = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await commonApi.getStatistics();

            if (response.success && response.data) {
                // Type guard to ensure it's ArtistStatistics
                const artistStats = response.data as any;
                setStats(artistStats);
            } else {
                throw new Error(response.message || 'Failed to fetch statistics');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error fetching statistics:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStatistics();
    }, [fetchStatistics]);

    const refetch = () => {
        fetchStatistics();
    };

    return {
        stats,
        loading,
        error,
        refetch,
    };
}

