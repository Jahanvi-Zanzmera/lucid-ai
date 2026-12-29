"use client";

import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/composed/table/table";
import { ColumnDef } from "@tanstack/react-table";
import {
    useReactTable,
    getCoreRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    getFilteredRowModel,
} from "@tanstack/react-table";
import { NotificationHistoryItem } from "@/api/admin/types";
import { format } from "date-fns";
import {
    CheckCircle,
    XCircle,
    Mail,
} from "lucide-react";
import { useAdminNotificationHistoryTable } from "@/modules/admin/hooks/use-admin-notification-history-table";
import NotificationHistoryFilters from "./notification-history-filters";
import StatsGrid, { StatsGridItem } from "@/components/composed/stats/stats-grid";
import { Loader } from "@/components/ui/loaders";

export default function NotificationHistoryTable() {
    const {
        data,
        stats,
        paginationInfo,
        isLoading,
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
    } = useAdminNotificationHistoryTable();

    const statsItems: StatsGridItem[] = useMemo(() => {
        if (!stats) return [];
        return [
            {
                id: "total",
                label: "Total Notifications",
                value: stats.total.toLocaleString(),
                sublabel: "All time",
                icon: <Mail className="h-4 w-4" />,
            },
            {
                id: "read",
                label: "Read",
                value: stats.read.toLocaleString(),
                sublabel: `${((stats.read / stats.total) * 100).toFixed(1)}% read rate`,
                icon: <CheckCircle className="h-4 w-4" />,
            },
            {
                id: "unread",
                label: "Unread",
                value: stats.unread.toLocaleString(),
                sublabel: `${((stats.unread / stats.total) * 100).toFixed(1)}% unread`,
                icon: <XCircle className="h-4 w-4" />,
            },
            {
                id: "system",
                label: "System",
                value: stats.byType.system.toLocaleString(),
                sublabel: "System notifications",
                icon: <Mail className="h-4 w-4" />,
            },
        ];
    }, [stats]);

    const columns: ColumnDef<NotificationHistoryItem>[] = useMemo(
        () => [
            {
                accessorKey: "user",
                header: "User",
                cell: ({ row }) => {
                    const user = row.original.userId;
                    return (
                        <div>
                            <div className="font-medium">{user.username}</div>
                            <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                    );
                },
            },
            {
                accessorKey: "type",
                header: "Type",
                cell: ({ row }) => {
                    const typeColors = {
                        system: "default",
                        sale: "secondary",
                        payout: "outline",
                        flagged: "destructive",
                    } as const;
                    return (
                        <Badge variant={typeColors[row.original.type] || "outline"}>
                            {row.original.type}
                        </Badge>
                    );
                },
            },
            {
                accessorKey: "message",
                header: "Message",
                cell: ({ row }) => (
                    <div className="max-w-md truncate">{row.original.message}</div>
                ),
            },
            {
                accessorKey: "read",
                header: "Status",
                cell: ({ row }) => (
                    <Badge variant={row.original.read ? "default" : "secondary"}>
                        {row.original.read ? (
                            <>
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Read
                            </>
                        ) : (
                            <>
                                <XCircle className="h-3 w-3 mr-1" />
                                Unread
                            </>
                        )}
                    </Badge>
                ),
            },
            {
                accessorKey: "createdAt",
                header: "Sent",
                cell: ({ row }) => format(new Date(row.original.createdAt), "MMM dd, yyyy HH:mm"),
            },
        ],
        []
    );

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
            pagination,
        },
        onSortingChange: setSorting,
        onColumnFiltersChange,
        onColumnVisibilityChange,
        onRowSelectionChange,
        onPaginationChange,
        manualFiltering: true,
        manualPagination: true,
        manualSorting: true,
        pageCount: paginationInfo?.totalPages,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
    });

    if (isLoading && data.length === 0) {
        return (
            <div className="space-y-4">
                <div className="rounded-lg border bg-paper shadow-sm p-12">
                    <Loader />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {stats && <StatsGrid items={statsItems} />}

            <NotificationHistoryFilters
                columnFilters={columnFilters}
                onColumnFiltersChange={onColumnFiltersChange}
            />

            <div className="rounded-lg border bg-paper shadow-sm overflow-x-hidden relative">
                {isLoading && (
                    <div className="absolute inset-0 bg-paper/80 backdrop-blur-sm z-10 flex items-center justify-center">
                        <Loader size="sm"  />
                    </div>
                )}
                <DataTable table={table} columns={columns} />
            </div>
        </div>
    );
}
