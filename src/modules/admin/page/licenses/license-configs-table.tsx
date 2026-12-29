/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge, Button } from "@/components/ui/";
import { DataTable } from "@/components/composed/table/table";
import { LicenseConfig, LicenseConfigFilters } from "@/api/admin/types";
import { ArrowUpDown, MoreHorizontal, Edit, Trash2, Eye } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import {
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";

interface LicenseConfigsTableProps {
    data: LicenseConfig[];
    defaultFilters?: Partial<LicenseConfigFilters>;
}

export default function LicenseConfigsTable({ data, defaultFilters = {} }: LicenseConfigsTableProps) {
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

    const columns: ColumnDef<LicenseConfig>[] = [
        {
            accessorKey: "id",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Configuration ID
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => (
                <div className="font-mono text-sm">
                    {(row.getValue("id") as string).slice(0, 8)}...
                </div>
            ),
        },
        {
            accessorKey: "name",
            header: "Configuration Name",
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
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => console.log("View configuration", row.original.id)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => console.log("Edit configuration", row.original.id)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => console.log("Delete configuration", row.original.id)}
                            className="text-red-600 focus:text-red-600"
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
            enableResizing: false,
            size: 100,
            enableHiding: false,
        },
    ];

    const table = useReactTable({
        data,
        columns,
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

    return (
        <div className="w-full overflow-x-hidden space-y-4">
            <div className="rounded-lg border bg-paper shadow-sm overflow-x-hidden">
                <DataTable table={table} columns={columns} />
            </div>
        </div>
    );
}
