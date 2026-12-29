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
import type { License, LicenseFilters } from "@/api/admin/types";

type PageInfo = {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
};

export const useAdminLicensesTable = (defaultFilters?: Partial<LicenseFilters>) => {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
        { id: "q", value: "" },
        { id: "status", value: defaultFilters?.status || undefined },
        { id: "licenseType", value: defaultFilters?.licenseType || undefined },
        { id: "buyerId", value: defaultFilters?.buyerId || undefined },
        { id: "artistId", value: defaultFilters?.artistId || undefined },
        { id: "artworkId", value: defaultFilters?.artworkId || undefined },
    ]);
    const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
    const [sorting, setSorting] = useState<SortingState>([]);

    const [data, setData] = useState<License[]>([]);
    const [paginationInfo, setPaginationInfo] = useState<PageInfo | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const apiParams: LicenseFilters = useMemo(() => {
        const find = (id: string) => columnFilters.find((f) => f.id === id)?.value as unknown;
        const status = (find("status") as LicenseFilters["status"]) || undefined;
        const licenseType = (find("licenseType") as LicenseFilters["licenseType"]) || undefined;
        const buyerId = (find("buyerId") as string) || undefined;
        const artistId = (find("artistId") as string) || undefined;
        const artworkId = (find("artworkId") as string) || undefined;
        const q = (find("q") as string) || undefined;

        return {
            page: pagination.pageIndex + 1,
            limit: pagination.pageSize,
            status,
            licenseType,
            buyerId,
            artistId,
            artworkId,
            q,
            sortBy: sorting[0]?.id || "createdAt",
            sortOrder: sorting[0]?.desc ? "desc" : "asc",
        };
    }, [columnFilters, pagination, sorting]);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await adminApi.listLicenses(apiParams);
            if (response.success) {
                setData(response.data.items);
                setPaginationInfo({
                    currentPage: response.data.page,
                    totalPages: response.data.totalPages,
                    totalItems: response.data.total,
                    itemsPerPage: response.data.limit,
                });
            }
        } catch (error) {
            console.error("Failed to fetch licenses:", error);
        } finally {
            setIsLoading(false);
        }
    }, [apiParams]);

    useEffect(() => {
        fetchData();
    }, [fetchData, refreshKey]);

    const onRowSelectionChange: OnChangeFn<RowSelectionState> = useCallback((updaterOrValue) => {
        setRowSelection(updaterOrValue);
    }, []);

    const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = useCallback((updaterOrValue) => {
        setColumnFilters(updaterOrValue);
    }, []);

    const onColumnVisibilityChange: OnChangeFn<VisibilityState> = useCallback((updaterOrValue) => {
        setColumnVisibility(updaterOrValue);
    }, []);

    const onPaginationChange: OnChangeFn<PaginationState> = useCallback((updaterOrValue) => {
        setPagination(updaterOrValue);
    }, []);

    const onSortingChange: OnChangeFn<SortingState> = useCallback((updaterOrValue) => {
        setSorting(updaterOrValue);
    }, []);

    const refresh = useCallback(() => {
        setRefreshKey(prev => prev + 1);
    }, []);

    return {
        data,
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
        onSortingChange,
        paginationInfo,
        isLoading,
        refresh,
    };
};
