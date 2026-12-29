/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import type { Report } from "@/api/admin/types";
import { DataTable } from "@/components/composed/table/table";
import { Badge, Button } from "@/components/ui/";
import Checkbox from "@/components/ui/checkbox";
import {
    ColumnDef,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, AlertCircle, CheckCircle2, XCircle, FileText } from "lucide-react";
import React, { useState, useMemo } from "react";
import { useAdminReportsTable } from "@/modules/admin/hooks/use-admin-reports-table";
import ReportsFilters from "@/modules/admin/page/reports/reports-filters";
import ReportsTableActions from "@/modules/admin/page/reports/reports-table-actions";
import ReportsBulkActions from "@/modules/admin/page/reports/reports-bulk-actions";
import { format } from "date-fns";
import StatsGrid, { StatsGridItem } from "@/components/composed/stats/stats-grid";
import { adminApi } from "@/api/admin";
import { toast } from "sonner";

const ReportsTable: React.FC = () => {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const {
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
        paginationInfo,
        stats: apiStats,
        refetch,
    } = useAdminReportsTable();

    const handleSelectAllChange = (isChecked: boolean) => {
        if (isChecked) {
            const allIds = data.map((r) => r.id).filter((id): id is string => !!id);
            setSelectedIds(allIds);
            // Update table row selection
            const selection: Record<string, boolean> = {};
            data.forEach((_, index) => {
                if (data[index].id) {
                    selection[index.toString()] = true;
                }
            });
            onRowSelectionChange(selection);
        } else {
            setSelectedIds([]);
            onRowSelectionChange({});
        }
    };

    const handleCheckboxChange = (reportId: string | undefined, isChecked: boolean, rowIndex: number) => {
        if (!reportId) return;

        setSelectedIds((prevSelected) => {
            if (isChecked) {
                return [...prevSelected, reportId];
            } else {
                return prevSelected.filter(id => id !== reportId);
            }
        });

        // Update table row selection
        onRowSelectionChange((prev: any) => {
            const newSelection = { ...prev };
            if (isChecked) {
                newSelection[rowIndex.toString()] = true;
            } else {
                delete newSelection[rowIndex.toString()];
            }
            return newSelection;
        });
    };

    const handleIndividualAction = async (reportId: string, status: string) => {
        try {
            const response = await adminApi.updateReportStatus(reportId, status);
            if (response.success) {
                toast.success(`Report marked as ${status} successfully`);
                refetch();
            } else {
                toast.error(response.message || "Failed to update report");
            }
        } catch (error) {
            console.error("Individual action error:", error);
            toast.error("An error occurred");
        }
    };

    const getReasonLabel = (reason: string) => {
        const labels: Record<string, string> = {
            inappropriate: "Inappropriate Content",
            copyright: "Copyright Infringement",
            spam: "Spam or Misleading",
            violence: "Violence or Harmful",
            nudity: "Nudity or Sexual Content",
            hate_speech: "Hate Speech",
            other: "Other",
        };
        return labels[reason] || reason;
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "pending":
                return <Badge variant="default" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
            case "resolved":
                return <Badge variant="secondary" className="bg-green-100 text-green-800">Resolved</Badge>;
            case "dismissed":
                return <Badge variant="destructive" className="bg-gray-100 text-gray-800">Dismissed</Badge>;
            default:
                return <Badge variant="default">{status}</Badge>;
        }
    };

    const columns: ColumnDef<Report>[] = [
        {
            id: "index",
            header: "S.No",
            cell: ({ row }) => row.index + 1,
            enableResizing: false,
            size: 70,
            enableHiding: true,
        },
        {
            id: "report-id",
            accessorKey: "id",
            enableHiding: true,
            header: ({ column }) => (
                <div className="flex items-center gap-3">
                    <Checkbox
                        id="select-all-reports"
                        label=""
                        checked={selectedIds.length === data.length && data.length > 0}
                        onChange={(e) => handleSelectAllChange(e.target.checked)}
                        aria-label="Select all"
                    />
                    <Button
                        variant="ghost"
                        className="px-0 hover:bg-transparent h-auto font-medium"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Report ID
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ),
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    <Checkbox
                        id={`select-report-${row.id}`}
                        label=""
                        checked={row.original.id ? selectedIds.includes(row.original.id) : false}
                        onChange={(e) => handleCheckboxChange(row.original.id, e.target.checked, row.index)}
                        aria-label="Select row"
                    />
                    <span className="truncate max-w-[200px]" title={row.original.id}>
                        {row.original.id}
                    </span>
                </div>
            ),
            enableResizing: true,
            size: 250,
        },
        {
            id: "artwork",
            accessorKey: "artwork.title",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Artwork
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                // Handle both populated artworkId and artwork fields
                const artwork = (row.original as any).artwork || (row.original as any).artworkId;
                if (!artwork || typeof artwork === 'string') {
                    return <span className="text-gray-400">-</span>;
                }
                const artworkTitle = artwork.title || 'Untitled';
                return (
                    <span className="font-medium">{artworkTitle}</span>
                );
            },
            enableResizing: true,
            size: 240,
        },
        {
            id: "reporter",
            accessorKey: "reporter.username",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Reporter
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                // Handle both populated reporterId and reporter fields
                const reporter = (row.original as any).reporter || (row.original as any).reporterId;
                if (!reporter || typeof reporter === 'string') {
                    return <span className="text-gray-400">-</span>;
                }
                return (
                    <div className="flex flex-col">
                        <span className="font-medium">{reporter.username || '-'}</span>
                        <span className="text-xs text-gray-500">{reporter.email || '-'}</span>
                    </div>
                );
            },
            enableResizing: true,
            size: 200,
        },
        {
            id: "reason",
            accessorKey: "reason",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Reason
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => (
                <span className="text-sm capitalize">{getReasonLabel(row.original.reason)}</span>
            ),
            enableResizing: true,
            size: 180,
        },
        {
            id: "status",
            accessorKey: "status",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Status
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => getStatusBadge(row.original.status),
            enableResizing: true,
            size: 140,
        },
        {
            id: "createdAt",
            accessorKey: "createdAt",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Reported At
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                // Handle both string and Date types
                const date = typeof row.original.createdAt === "string"
                    ? new Date(row.original.createdAt)
                    : row.original.createdAt;
                return format(date, "MMM d, yyyy HH:mm");
            },
            enableResizing: true,
            size: 180,
        },
        {
            id: "actions",
            header: "Actions",
            cell: ({ row }) => {
                const report = row.original;
                const isResolved = report.status === 'resolved';
                const isDismissed = report.status === 'dismissed';

                return (
                    <div className="flex items-center gap-2">
                        {/* Quick Action Buttons */}
                        <div className="flex items-center gap-1">
                            {!isResolved && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 px-2"
                                    onClick={() => handleIndividualAction(report.id, 'resolved')}
                                    title="Mark as Resolved"
                                >
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                </Button>
                            )}
                            {!isDismissed && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 px-2"
                                    onClick={() => handleIndividualAction(report.id, 'dismissed')}
                                    title="Dismiss"
                                >
                                    <XCircle className="h-4 w-4 text-gray-600" />
                                </Button>
                            )}
                        </div>

                        {/* More Options Dropdown */}
                        <ReportsTableActions
                            report={report}
                            onUpdate={refetch}
                        />
                    </div>
                );
            },
            enableResizing: false,
            size: 150,
            enableHiding: false,
        },
    ];

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            columnVisibility,
            rowSelection,
            columnFilters,
            pagination,
        },
        onSortingChange: setSorting,
        onColumnFiltersChange,
        onColumnVisibilityChange,
        onRowSelectionChange,
        onPaginationChange,
        manualFiltering: true,
        manualPagination: true,
        pageCount: paginationInfo?.totalPages,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        enableRowSelection: true,
        enableColumnResizing: true,
        columnResizeMode: "onChange",
    });

    const stats: StatsGridItem[] = useMemo(() => {
        const total = apiStats?.total || paginationInfo?.totalItems || 0;
        const pending = apiStats?.pending || 0;
        const resolved = apiStats?.resolved || 0;
        const dismissed = apiStats?.dismissed || 0;

        return [
            {
                id: "total",
                label: "Total Reports",
                value: total.toLocaleString(),
                sublabel: "All reports",
                icon: <FileText className="h-4 w-4" />
            },
            {
                id: "pending",
                label: "Pending",
                value: pending.toLocaleString(),
                sublabel: "Awaiting review",
                icon: <AlertCircle className="h-4 w-4" />
            },
            {
                id: "resolved",
                label: "Resolved",
                value: resolved.toLocaleString(),
                sublabel: "Completed",
                icon: <CheckCircle2 className="h-4 w-4" />
            },
            {
                id: "dismissed",
                label: "Dismissed",
                value: dismissed.toLocaleString(),
                sublabel: "Dismissed reports",
                icon: <XCircle className="h-4 w-4" />
            },
        ];
    }, [apiStats, paginationInfo]);

    return (
        <div className="w-full overflow-x-hidden space-y-4">
            <StatsGrid items={stats} />
            <ReportsFilters columnFilters={columnFilters} onColumnFiltersChange={onColumnFiltersChange} />

            {/* Bulk Actions - Always visible when items are selected */}
            {selectedIds.length > 0 && (
                <ReportsBulkActions
                    selectedIds={selectedIds}
                    onSuccess={refetch}
                    onClearSelection={() => {
                        setSelectedIds([]);
                        table.resetRowSelection();
                    }}
                />
            )}

            <div className="rounded-lg border bg-paper shadow-sm overflow-x-hidden">
                <DataTable table={table} columns={columns} />
            </div>
        </div>
    );
};

export default ReportsTable;

