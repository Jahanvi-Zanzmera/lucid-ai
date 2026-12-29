import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '@/api/admin';
import type { DashboardStats, RecentActivity } from '@/api/admin';

export function useDashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const [statsResponse, activityResponse] = await Promise.all([
                adminApi.getDashboardStats(),
                adminApi.getDashboardRecentActivity(10)
            ]);

            if (statsResponse.success) {
                setStats(statsResponse.data.data);
            } else {
                throw new Error(statsResponse.message || 'Failed to fetch dashboard stats');
            }

            if (activityResponse.success) {
                setRecentActivity(activityResponse.data.data);
            } else {
                console.warn('Failed to fetch recent activity:', activityResponse.message);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error fetching dashboard data:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const refetch = () => {
        fetchDashboardData();
    };

    return {
        stats,
        recentActivity,
        loading,
        error,
        refetch,
    };
}
