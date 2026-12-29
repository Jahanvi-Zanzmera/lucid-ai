/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useMemo, useState } from "react";
import type {
    ColumnFiltersState,
    OnChangeFn,
    PaginationState,
    SortingState,
    VisibilityState,
    RowSelectionState,
} from "@tanstack/react-table";
import { adminApi } from "@/api/admin";
import type { User, UserFilters } from "@/api/admin/types";

type PageInfo = {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
};

export const useAdminUsersTable = (defaultRole?: 'buyer' | 'artist') => {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
        { id: "q", value: "" },
        { id: "role", value: defaultRole },
        { id: "status", value: undefined },
        { id: "isVerified", value: undefined },
        { id: "isDeleted", value: undefined },
    ]);

    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });

    const [sorting, setSorting] = useState<SortingState>([]);

    const [data, setData] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [paginationInfo, setPaginationInfo] = useState<PageInfo | undefined>(undefined);
    const [stats, setStats] = useState<{ total: number; active: number; suspended: number; pending: number } | undefined>(undefined);
    const [refreshKey, setRefreshKey] = useState(0);

    const apiParams: UserFilters = useMemo(() => {
        const find = (id: string) => columnFilters.find((f) => f.id === id)?.value as unknown;
        const role = (find("role") as UserFilters["role"]) || undefined;
        const status = (find("status") as UserFilters["status"]) || undefined;
        const isVerifiedRaw = find("isVerified");
        const isDeletedRaw = find("isDeleted");
        const q = (find("q") as string) || undefined;

        return {
            page: pagination.pageIndex + 1,
            limit: pagination.pageSize,
            role,
            status,
            isVerified: typeof isVerifiedRaw === "boolean" ? isVerifiedRaw : undefined,
            isDeleted: typeof isDeletedRaw === "boolean" ? isDeletedRaw : undefined,
            q,
            sortBy: sorting[0]?.id || "createdAt",
            sortOrder: sorting[0]?.desc ? "desc" : "asc",
        };
    }, [columnFilters, pagination.pageIndex, pagination.pageSize, sorting]);

    const fetchUsers = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await adminApi.listUsers(apiParams);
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
        fetchUsers();
    }, [fetchUsers, refreshKey]);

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
        sorting,
        columnVisibility,
        rowSelection,
        columnFilters,
        pagination,
        onRowSelectionChange: setRowSelection,
        onColumnFiltersChange,
        onColumnVisibilityChange,
        onPaginationChange,
        setSorting,
        data,
        isLoading,
        paginationInfo,
        stats,
        refetch,
    };
};


