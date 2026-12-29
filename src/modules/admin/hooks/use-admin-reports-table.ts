/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useMemo, useState } from "react";
import type {
    ColumnFiltersState,
    OnChangeFn,
    PaginationState,
    RowSelectionState,
    SortingState,
    VisibilityState,
} from "@tanstack/react-table";
import { adminApi } from "@/api/admin";
import type { Report, ReportFilters } from "@/api/admin/types";

type PageInfo = {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
};

export const useAdminReportsTable = () => {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
        { id: "status", value: undefined },
        { id: "reason", value: undefined },
    ]);
    const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
    const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }]);

    const [data, setData] = useState<Report[]>([]);
    const [paginationInfo, setPaginationInfo] = useState<PageInfo | undefined>(undefined);
    const [stats, setStats] = useState<{ total: number; pending: number; resolved: number; dismissed: number } | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const apiParams: ReportFilters = useMemo(() => {
        const find = (id: string) => columnFilters.find((f) => f.id === id)?.value as unknown;
        const status = (find("status") as ReportFilters["status"]) || undefined;
        const reason = (find("reason") as string) || undefined;

        return {
            page: pagination.pageIndex + 1,
            limit: pagination.pageSize,
            status,
            reason,
            sortBy: sorting[0]?.id || "createdAt",
            sortOrder: sorting[0]?.desc ? "desc" : "asc",
        } as ReportFilters;
    }, [columnFilters, pagination.pageIndex, pagination.pageSize, sorting]);

    const fetchReports = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await adminApi.listReports(apiParams);
            if (res && (res as any).data) {
                const payload = (res as any).data;
                setData(payload.items ?? []);
                setPaginationInfo({
                    currentPage: payload.page,
                    totalPages: payload.totalPages,
                    totalItems: payload.total,
                    itemsPerPage: payload.limit,
                });
                if (payload.stats) {
                    setStats(payload.stats);
                }
            }
        } finally {
            setIsLoading(false);
        }
    }, [apiParams]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports, refreshKey]);

    const onPaginationChange: OnChangeFn<PaginationState> = (getPayload) => {
        const payload = (getPayload as CallableFunction)(pagination);
        setPagination(payload);
        setRefreshKey((k) => k + 1);
        return payload;
    };

    const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (getPayload) => {
        const payload = (getPayload as CallableFunction)(columnFilters);
        setColumnFilters(payload);
        setPagination({ pageIndex: 0, pageSize: pagination.pageSize });
        setRefreshKey((k) => k + 1);
        return payload;
    };

    const onColumnVisibilityChange: OnChangeFn<VisibilityState> = (getPayload) => {
        const payload = (getPayload as CallableFunction)(columnVisibility);
        setColumnVisibility(payload);
        return payload;
    };

    const refetch = () => setRefreshKey((k) => k + 1);

    return {
        data,
        isLoading,
        paginationInfo,
        stats,
        sorting,
        setSorting,
        columnFilters,
        columnVisibility,
        rowSelection,
        pagination,
        onRowSelectionChange: setRowSelection,
        onColumnFiltersChange,
        onColumnVisibilityChange,
        onPaginationChange,
        refetch,
    };
};

