"use client";

import React, { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge, Button } from "@/components/ui/";
import { DataTable } from "@/components/composed/table/table";
import { LicenseConfig, LicenseConfigFilters } from "@/api/admin/types";
import { ArrowUpDown, FileText, CheckCircle, XCircle, Clock } from "lucide-react";
// table actions provide their own dropdown menu
import LicenseConfigCreate, { LicenseConfigTableActions } from "./license-config-action";
import { format } from "date-fns";
import { useAdminLicenseConfigsTable } from "@/modules/admin/hooks/use-admin-license-configs-table";
import LicenseConfigFiltersComponent from "./license-config-filters";
import StatsGrid, { StatsGridItem } from "@/components/composed/stats/stats-grid";
import { useMemo } from "react";
import {
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";

interface LicensesTableProps {
    defaultFilters?: Partial<LicenseConfigFilters>;
}

export default function LicensesTable({ defaultFilters = {} }: LicensesTableProps) {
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
    } = useAdminLicenseConfigsTable(defaultFilters);


    const getStatusBadge = (status: string) => {
        const variants = {
            active: "default",
            revoked: "destructive",
            refunded: "secondary",
            expired: "outline"
        } as const;

        return (
            <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        );
    };

    const getLicenseTypeBadge = (type: string) => {
        const variants = {
            personal: "secondary",
            commercial: "default",
            exclusive: "destructive"
        } as const;

        return (
            <Badge variant={variants[type as keyof typeof variants] || "secondary"}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
            </Badge>
        );
    };

    const handleCheckboxChange = (userId: string | undefined, isChecked: boolean) => {
        if (!userId) return;

        setSelectedIds((prevSelected) => {
            if (isChecked) {
                return [...prevSelected, userId];
            } else {
                return prevSelected.filter(id => id !== userId);
            }
        });
    };

    const handleSelectAllChange = (isChecked: boolean) => {
        if (isChecked) {
            const allIds = data.map(user => user.id).filter((id): id is string => id !== undefined);
            setSelectedIds(allIds);
        } else {
            setSelectedIds([]);
        }
    };

    const columns: ColumnDef<LicenseConfig>[] = [
        {
            id: "index",
            header: "S.No",
            cell: ({ row }) => {
                return row.index + 1;
            },
            enableResizing: false,
            size: 80,
            enableHiding: true,
        },
        {
            id: "id",
            accessorKey: "id",
            enableHiding: true,
            header: ({ column }) => (
                <div className="flex items-center gap-3">
                    <Checkbox
                        id="select-all-users"
                        label=""
                        checked={selectedIds.length === data.length && data.length > 0}
                        onChange={(e) => handleSelectAllChange(e.target.checked)}
                        aria-label="Select all"
                    />
                    <Button
                        variant="ghost"
                        className="px-0 hover:bg-transparent h-auto font-medium"
                        onClick={() =>
                            column.toggleSorting(column.getIsSorted() === "asc")
                        }
                    >
                        License ID
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ),
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    <Checkbox
                        id={`select-user-${row.id}`}
                        label=""
                        checked={row.original.id ? selectedIds.includes(row.original.id) : false}
                        onChange={(e) => handleCheckboxChange(row.original.id, e.target.checked)}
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
            accessorKey: "name",
            header: "License Name",
            cell: ({ row }) => (
                <div className="max-w-[200px]">
                    <div className="font-medium truncate">
                        {row.getValue("name")}
                    </div>
                    <div className="text-sm text-muted-foreground truncate">
                        {row.original.description || "No description"}
                    </div>
                </div>
            ),
        },
        {
            accessorKey: "licenseType",
            header: "Type",
            cell: ({ row }) => getLicenseTypeBadge(row.getValue("licenseType")),
        },
        {
            accessorKey: "price",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Price
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => (
                <div className="font-medium">
                    {row.original.currency} {row.getValue("price")}
                </div>
            ),
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => getStatusBadge(row.getValue("status")),
        },
        {
            accessorKey: "isPerpetual",
            header: "Duration",
            cell: ({ row }) => (
                <div className="text-sm">
                    {row.getValue("isPerpetual") ? "Perpetual" : "Limited"}
                </div>
            ),
        },
        {
            accessorKey: "usageRights",
            header: "Usage Rights",
            cell: ({ row }) => {
                const rights = row.getValue("usageRights") as string[];
                return (
                    <div className="text-sm">
                        {rights.length > 0 ? `${rights.length} rights` : "No rights"}
                    </div>
                );
            },
        },
        {
            accessorKey: "createdBy",
            header: "Created By",
            cell: ({ row }) => {
                const createdBy = row.original.createdBy;
                return (
                    <div>
                        <div className="font-medium">
                            {createdBy?.username || "Unknown"}
                        </div>
                        <div className="text-sm text-muted-foreground">
                            {createdBy?.email}
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: "createdAt",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Created
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => (
                <div className="text-sm">
                    {format(new Date(row.getValue("createdAt")), "MMM dd, yyyy")}
                </div>
            ),
        },
        {
            id: "actions",
            header: "Actions",
            cell: ({ row }) => (
                <LicenseConfigTableActions configId={row.original.id} onChanged={async () => { await refetch(); }} />
            ),
            enableResizing: false,
            size: 100,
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
        const total = apiStats?.total || paginationInfo?.total || 0;
        const active = apiStats?.active || 0;
        const revoked = apiStats?.revoked || 0;
        const expired = apiStats?.expired || 0;

        return [
            {
                id: "total-configs",
                label: "Total Configurations",
                value: total.toLocaleString(),
                sublabel: "All license configurations",
                icon: <FileText className="h-4 w-4" />
            },
            {
                id: "active",
                label: "Active",
                value: active.toLocaleString(),
                sublabel: "Currently active",
                icon: <CheckCircle className="h-4 w-4" />
            },
            {
                id: "revoked",
                label: "Revoked",
                value: revoked.toLocaleString(),
                sublabel: "Revoked configurations",
                icon: <XCircle className="h-4 w-4" />
            },
            {
                id: "expired",
                label: "Expired",
                value: expired.toLocaleString(),
                sublabel: "Expired configurations",
                icon: <Clock className="h-4 w-4" />
            }
        ];
    }, [apiStats, paginationInfo]);

    return (
        <div className="w-full overflow-x-hidden space-y-4">
            <StatsGrid items={stats} />
            <div className="flex justify-between items-center">
                <LicenseConfigFiltersComponent
                    columnFilters={columnFilters}
                    onColumnFiltersChange={onColumnFiltersChange}
                />
                <LicenseConfigCreate />
            </div>
            <div className="rounded-lg border bg-paper shadow-sm overflow-x-hidden">
                <DataTable table={table} columns={columns} />
            </div>
        </div>
    );
}
