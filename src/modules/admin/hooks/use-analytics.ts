/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '@/api/admin';
import type { AnalyticsData } from '@/api/admin/types';

interface UseAnalyticsParams {
    period?: string;
    limit?: number;
}

export function useAnalytics(params?: UseAnalyticsParams) {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchAnalytics = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response:any = await adminApi.getAnalytics({
                period: params?.period || '30d',
                limit: params?.limit || 10
            });

            if (response.success && response.data) {
                setData(response.data);
            } else {
                throw new Error(response.message || 'Failed to fetch analytics');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error fetching analytics:', err);
        } finally {
            setLoading(false);
        }
    }, [params?.period, params?.limit]);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    const refetch = () => {
        fetchAnalytics();
    };

    return {
        data,
        loading,
        error,
        refetch,
    };
}

