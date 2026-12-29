/* eslint-disable react-hooks/exhaustive-deps */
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
import type { NotificationHistoryItem, NotificationHistoryFilters } from "@/api/admin/types";

type PageInfo = {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
};

export const useAdminNotificationHistoryTable = (defaultFilters?: Partial<NotificationHistoryFilters>) => {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
        { id: "search", value: "" },
        { id: "type", value: defaultFilters?.type || undefined },
        { id: "read", value: defaultFilters?.read !== undefined ? String(defaultFilters.read) : undefined },
        { id: "limit", value: String(defaultFilters?.limit || 50) },
    ]);
    const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 50 });
    const [sorting, setSorting] = useState<SortingState>([]);

    const [data, setData] = useState<NotificationHistoryItem[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [paginationInfo, setPaginationInfo] = useState<PageInfo | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const apiParams: NotificationHistoryFilters = useMemo(() => {
        const find = (id: string) => columnFilters.find((f) => f.id === id)?.value as unknown;
        const type = (find("type") as NotificationHistoryFilters["type"]) || undefined;
        const read = find("read") !== undefined ? find("read") === "true" || find("read") === true : undefined;
        const search = (find("search") as string)?.trim() || undefined;
        const limit = find("limit") ? Number(find("limit")) : 50;

        return {
            page: pagination.pageIndex + 1,
            limit,
            type,
            read,
            search,
            sortBy: sorting[0]?.id || "createdAt",
            sortOrder: sorting[0]?.desc ? "desc" : "asc",
        } as NotificationHistoryFilters;
    }, [columnFilters, pagination.pageIndex, pagination.pageSize, sorting]);

    const fetchNotifications = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await adminApi.getNotificationHistory(apiParams);
            if (res && res.data) {
                const payload = res.data;
                setData(payload.notifications ?? []);
                setStats(payload.stats);
                setPaginationInfo({
                    currentPage: payload.pagination.page,
                    totalPages: payload.pagination.pages,
                    totalItems: payload.pagination.total,
                    itemsPerPage: payload.pagination.limit,
                });
            } else {
                setData([]);
                setStats(null);
                setPaginationInfo(undefined);
            }
        } catch (error) {
            console.error('Error fetching notification history:', error);
            setData([]);
            setStats(null);
            setPaginationInfo(undefined);
        } finally {
            setIsLoading(false);
        }
    }, [apiParams]);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications, refreshKey]);

    const onPaginationChange: OnChangeFn<PaginationState> = (getPayload) => {
        const payload = (getPayload as CallableFunction)(pagination);
        setPagination(payload);
        return payload;
    };

    const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (getPayload) => {
        const payload = (getPayload as CallableFunction)(columnFilters);
        setColumnFilters(payload);
        setPagination({ pageIndex: 0, pageSize: pagination.pageSize });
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
        stats,
        isLoading,
        paginationInfo,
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

