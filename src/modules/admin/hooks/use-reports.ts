/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '@/api/admin';
import type { Report, ReportFilters } from '@/api/admin';

export function useReports(filters: ReportFilters = {}) {
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });

    const fetchReports = useCallback(async (newFilters?: Partial<ReportFilters>) => {
        setLoading(true);
        setError(null);

        try {
            const currentFilters = { ...filters, ...newFilters };
            const response = await adminApi.listReports(currentFilters);

            if (response.success) {
                setReports(response.data.items);
                setPagination({
                    page: response.data.page,
                    limit: response.data.limit,
                    total: response.data.total,
                    totalPages: response.data.totalPages,
                });
            } else {
                throw new Error(response.message || 'Failed to fetch reports');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error fetching reports:', err);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    const refetch = () => {
        fetchReports();
    };

    const updateFilters = (newFilters: Partial<ReportFilters>) => {
        fetchReports(newFilters);
    };

    return {
        reports,
        loading,
        error,
        pagination,
        refetch,
        updateFilters,
    };
}

export function useReportActions() {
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
            console.error('Error performing report action:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = (reportId: string, status: string) =>
        performAction(() => adminApi.updateReportStatus(reportId, status));

    const getReport = (reportId: string) =>
        performAction(() => adminApi.getReportById(reportId));

    return {
        loading,
        error,
        updateStatus,
        getReport,
    };
}
