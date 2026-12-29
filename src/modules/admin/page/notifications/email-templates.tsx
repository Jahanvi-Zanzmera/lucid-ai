"use client";

import { useEffect, useMemo } from "react";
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
import { EmailTemplate, EmailTemplateCategory } from "@/api/admin/types";
import { format } from "date-fns";
import {
    CheckCircle,
    XCircle,
} from "lucide-react";
import { useAdminEmailTemplatesTable } from "@/modules/admin/hooks/use-admin-email-templates-table";
import EmailTemplateFilters from "./email-template-filters";
import EmailTemplateAction from "./email-template-action";

interface EmailTemplatesTableProps {
    onReady?: (helpers: { refetch: () => void }) => void;
}

export default function EmailTemplatesTable({ onReady }: EmailTemplatesTableProps = {}) {
    const {
        data,
        paginationInfo,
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
        refetch,
    } = useAdminEmailTemplatesTable();

    // Debug: Log data to console
    useEffect(() => {
        console.log('Email templates data:', data, 'Count:', data.length);
    }, [data]);

    useEffect(() => {
        onReady?.({ refetch });
    }, [onReady, refetch]);

    const columns: ColumnDef<EmailTemplate>[] = useMemo(
        () => [
            {
                accessorKey: "name",
                header: "Name",
                cell: ({ row }) => (
                    <div className="font-medium">{row.original.name}</div>
                ),
            },
            {
                accessorKey: "subject",
                header: "Subject",
                cell: ({ row }) => (
                    <div className="max-w-md truncate">{row.original.subject}</div>
                ),
            },
            {
                accessorKey: "category",
                header: "Category",
                cell: ({ row }) => {
                    const categoryColors: Record<EmailTemplateCategory, "default" | "secondary" | "outline"> = {
                        system: "default",
                        user: "secondary",
                        transaction: "outline",
                        marketing: "default",
                        notification: "secondary",
                    };
                    return (
                        <Badge variant={categoryColors[row.original.category] || "outline"}>
                            {row.original.category}
                        </Badge>
                    );
                },
            },
            {
                accessorKey: "isActive",
                header: "Status",
                cell: ({ row }) => (
                    <Badge variant={row.original.isActive ? "default" : "secondary"}>
                        {row.original.isActive ? (
                            <>
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Active
                            </>
                        ) : (
                            <>
                                <XCircle className="h-3 w-3 mr-1" />
                                Inactive
                            </>
                        )}
                    </Badge>
                ),
            },
            {
                accessorKey: "variables",
                header: "Variables",
                cell: ({ row }) => (
                    <div className="flex flex-wrap gap-1">
                        {row.original.variables.slice(0, 3).map((v) => (
                            <Badge key={v} variant="outline" className="text-xs">
                                {`{{${v}}}`}
                            </Badge>
                        ))}
                        {row.original.variables.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                                +{row.original.variables.length - 3}
                            </Badge>
                        )}
                    </div>
                ),
            },
            {
                accessorKey: "updatedAt",
                header: "Last Updated",
                cell: ({ row }) => format(new Date(row.original.updatedAt), "MMM dd, yyyy"),
            },
            {
                id: "actions",
                cell: ({ row }) => {
                    return (
                        <EmailTemplateAction
                            template={row.original}
                            onActionComplete={refetch}
                        />
                    );
                },
            },
        ],
        [refetch]
    );

    // Filter out non-column filters (like "q", "category", "isActive") before passing to table
    const tableColumnFilters = useMemo(() => {
        return columnFilters.filter((filter) => {
            // Only include filters that correspond to actual table columns
            const columnIds = ['name', 'subject', 'category', 'isActive', 'variables', 'updatedAt'];
            return columnIds.includes(filter.id);
        });
    }, [columnFilters]);

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            columnFilters: tableColumnFilters,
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

    return (
        <div className="space-y-4">
            <EmailTemplateFilters
                columnFilters={columnFilters}
                onColumnFiltersChange={onColumnFiltersChange}
            />

            <div className="rounded-lg border bg-paper shadow-sm overflow-x-hidden">
                <DataTable table={table} columns={columns} />
            </div>
        </div>
    );
}
