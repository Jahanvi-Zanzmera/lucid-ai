/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge, Button } from "@/components/ui/";
import { DataTable } from "@/components/composed/table/table";
import { LicenseAssignment, LicenseAssignmentFilter, CreateLicenseAssignmentRequest } from "@/api/admin/types";
import { ArrowUpDown, MoreHorizontal, Edit, Trash2, Download, Eye } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import LicenseAssignmentCreate from "./license-assignment-create";
import { format } from "date-fns";
import { useAdminLicenseAssignmentsTable } from "@/modules/admin/hooks/use-admin-license-assignments-table";
import LicenseAssignmentFilters from "./license-assignment-filters";
import {
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";

interface LicenseAssignmentsTableProps {
    defaultFilters?: Partial<LicenseAssignmentFilter>;
}

export default function LicenseAssignmentsTable({ defaultFilters = {} }: LicenseAssignmentsTableProps) {
    const handleCreateAssignment = (data: CreateLicenseAssignmentRequest) => {
        // TODO: Implement create license assignment API call
        // Here you would call the API to create the license assignment
        // adminApi.createLicenseAssignment(data);
    };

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
    } = useAdminLicenseAssignmentsTable(defaultFilters);

    const getStatusBadge = (status: string) => {
        const variants = {
            active: "default",
            revoked: "destructive",
            refunded: "secondary"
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

    const columns: ColumnDef<LicenseAssignment>[] = [
        {
            accessorKey: "id",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Assignment ID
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
            accessorKey: "artwork.title",
            header: "Artwork",
            cell: ({ row }) => {
                const artwork = row.original.artwork;
                return (
                    <div className="max-w-[200px]">
                        <div className="font-medium truncate">
                            {artwork?.title || "Unknown Artwork"}
                        </div>
                        <div className="text-sm text-muted-foreground">
                            ID: {row.original.artworkId.slice(0, 8)}...
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: "buyer.username",
            header: "Buyer",
            cell: ({ row }) => {
                const buyer = row.original.buyer;
                return (
                    <div>
                        <div className="font-medium">
                            {buyer?.username || "Unknown Buyer"}
                        </div>
                        <div className="text-sm text-muted-foreground">
                            {buyer?.email}
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: "artist.username",
            header: "Artist",
            cell: ({ row }) => {
                const artist = row.original.artist;
                return (
                    <div>
                        <div className="font-medium">
                            {artist?.username || "Unknown Artist"}
                        </div>
                        <div className="text-sm text-muted-foreground">
                            {artist?.email}
                        </div>
                    </div>
                );
            },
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
            accessorKey: "assignedBy",
            header: "Assigned By",
            cell: ({ row }) => {
                const assignedBy = row.original.assignedBy;
                return (
                    <div>
                        <div className="font-medium">
                            {assignedBy?.username || "Unknown"}
                        </div>
                        <div className="text-sm text-muted-foreground">
                            {assignedBy?.email}
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: "assignedAt",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Assigned
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => (
                <div className="text-sm">
                    {format(new Date(row.getValue("assignedAt")), "MMM dd, yyyy")}
                </div>
            ),
        },
        {
            accessorKey: "expiresAt",
            header: "Expires",
            cell: ({ row }) => {
                const expiresAt = row.getValue("expiresAt") as string;
                return (
                    <div className="text-sm">
                        {expiresAt ? format(new Date(expiresAt), "MMM dd, yyyy") : "Never"}
                    </div>
                );
            },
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
                        <DropdownMenuItem onClick={() => console.log("View assignment", row.original.id)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => console.log("Edit assignment", row.original.id)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => console.log("Download receipt", row.original.id)}>
                            <Download className="mr-2 h-4 w-4" />
                            Download Receipt
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => console.log("Delete assignment", row.original.id)}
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

    return (
        <div className="w-full overflow-x-hidden space-y-4">
            <div className="flex justify-between items-center">
                <LicenseAssignmentFilters
                    columnFilters={columnFilters}
                    onColumnFiltersChange={onColumnFiltersChange}
                />
                <LicenseAssignmentCreate onCreateAssignment={handleCreateAssignment} />
            </div>
            <div className="rounded-lg border bg-paper shadow-sm overflow-x-hidden">
                <DataTable table={table} columns={columns} />
            </div>
        </div>
    );
}
