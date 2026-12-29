/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '@/api/admin';
import type { RecentActivity } from '@/api/admin/types';

interface UseRecentActivityParams {
    limit?: number;
}

export function useRecentActivity(params?: UseRecentActivityParams) {
    const [activities, setActivities] = useState<RecentActivity[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchActivities = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response:any = await adminApi.getRecentActivity({
                limit: params?.limit || 20
            });

            if (response.success && response.data) {
                setActivities(response.data);
            } else {
                throw new Error(response.message || 'Failed to fetch recent activity');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error fetching recent activity:', err);
        } finally {
            setLoading(false);
        }
    }, [params?.limit]);

    useEffect(() => {
        fetchActivities();
    }, [fetchActivities]);

    const refetch = () => {
        fetchActivities();
    };

    return {
        activities,
        loading,
        error,
        refetch,
    };
}

