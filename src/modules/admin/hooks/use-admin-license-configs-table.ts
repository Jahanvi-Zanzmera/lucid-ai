/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { adminApi } from "@/api/admin";
import { LicenseConfig, LicenseConfigFilters } from "@/api/admin/types";
import { SortingState, ColumnFiltersState, VisibilityState, RowSelectionState, PaginationState } from "@tanstack/react-table";

export function useAdminLicenseConfigsTable(defaultFilters: Partial<LicenseConfigFilters> = {}) {
    const [data, setData] = useState<LicenseConfig[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [paginationInfo, setPaginationInfo] = useState<{
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    } | null>(null);
    const [stats, setStats] = useState<{ total: number; active: number; revoked: number; expired: number } | undefined>(undefined);

    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            const filters: LicenseConfigFilters = {
                ...defaultFilters,
                page: pagination.pageIndex + 1,
                limit: pagination.pageSize,
                sortBy: sorting.length > 0 ? sorting[0].id : undefined,
                sortOrder: sorting.length > 0 ? (sorting[0].desc ? 'desc' : 'asc') : undefined,
                ...columnFilters.reduce((acc, filter) => {
                    (acc as Record<string, any>)[filter.id as string] = filter.value;
                    return acc;
                }, {}),
            };

            const response: any = await adminApi.listLicenseConfigs(filters);

            if (response.success) {
                setData(response.data.items);
                setPaginationInfo({
                    page: response.data.page,
                    limit: response.data.limit,
                    total: response.data.total,
                    totalPages: response.data.totalPages,
                });
                if (response.data.stats) {
                    setStats(response.data.stats);
                }
            } else {
                setError("Failed to fetch license configurations");
            }
        } catch (err) {
            setError("An error occurred while fetching license configurations");
            console.error("Error fetching license configurations:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [pagination, sorting, columnFilters]);

    const onColumnFiltersChange = (updater: any) => {
        if (typeof updater === 'function') {
            setColumnFilters(updater);
        } else {
            setColumnFilters(updater);
        }
    };

    const onColumnVisibilityChange = (updater: any) => {
        if (typeof updater === 'function') {
            setColumnVisibility(updater);
        } else {
            setColumnVisibility(updater);
        }
    };

    const onRowSelectionChange = (updater: any) => {
        if (typeof updater === 'function') {
            setRowSelection(updater);
        } else {
            setRowSelection(updater);
        }
    };

    const onPaginationChange = (updater: any) => {
        if (typeof updater === 'function') {
            setPagination(updater);
        } else {
            setPagination(updater);
        }
    };

    return {
        data,
        loading,
        error,
        sorting,
        setSorting,
        columnFilters,
        columnVisibility,
        rowSelection,
        pagination,
        onRowSelectionChange,
        onColumnFiltersChange,
        onColumnVisibilityChange,
        onPaginationChange,
        paginationInfo,
        stats,
        refetch: fetchData,
    };
}
