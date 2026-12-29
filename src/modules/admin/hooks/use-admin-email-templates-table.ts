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
import type { EmailTemplate, EmailTemplateFilters } from "@/api/admin/types";

type PageInfo = {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
};

export const useAdminEmailTemplatesTable = (defaultFilters?: Partial<EmailTemplateFilters>) => {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
        { id: "q", value: "" },
        { id: "category", value: defaultFilters?.category || undefined },
        { id: "isActive", value: defaultFilters?.isActive !== undefined ? String(defaultFilters.isActive) : undefined },
    ]);
    const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
    const [sorting, setSorting] = useState<SortingState>([]);

    const [data, setData] = useState<EmailTemplate[]>([]);
    const [paginationInfo, setPaginationInfo] = useState<PageInfo | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const apiParams: EmailTemplateFilters = useMemo(() => {
        const find = (id: string) => columnFilters.find((f) => f.id === id)?.value as unknown;
        const category = (find("category") as EmailTemplateFilters["category"]) || undefined;
        const isActive = find("isActive") !== undefined ? find("isActive") === "true" || find("isActive") === true : undefined;
        const search = (find("q") as string)?.trim() || undefined;

        return {
            page: pagination.pageIndex + 1,
            limit: pagination.pageSize,
            category,
            isActive,
            search,
            sortBy: sorting[0]?.id || "createdAt",
            sortOrder: sorting[0]?.desc ? "desc" : "asc",
        } as EmailTemplateFilters;
    }, [columnFilters, pagination.pageIndex, pagination.pageSize, sorting]);

    const fetchTemplates = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await adminApi.listEmailTemplates(apiParams);
            if (res && res.data) {
                // Backend returns: { templates, page, limit, total, totalPages }
                // Type definition says: { templates, pagination: { page, limit, total, pages } }
                // Using type assertion to handle the mismatch
                const payload = res.data as any;
                const templates = payload.templates ?? [];
                setData(templates);
                setPaginationInfo({
                    currentPage: payload.page ?? payload.pagination?.page,
                    totalPages: payload.totalPages ?? payload.pagination?.pages,
                    totalItems: payload.total ?? payload.pagination?.total,
                    itemsPerPage: payload.limit ?? payload.pagination?.limit,
                });
            } else {
                console.warn('No data in response:', res);
                setData([]);
                setPaginationInfo(undefined);
            }
        } catch (error) {
            console.error('Error fetching email templates:', error);
            setData([]);
            setPaginationInfo(undefined);
        } finally {
            setIsLoading(false);
        }
    }, [apiParams]);

    useEffect(() => {
        fetchTemplates();
    }, [fetchTemplates, refreshKey]);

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

