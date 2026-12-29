/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { User } from "@/api/admin/types";
import { DataTable } from "@/components/composed/table/table";
import { Badge } from "@/components/ui/";
import { Button } from "@/components/ui/";
import Checkbox from "@/components/ui/checkbox";
import {
    ColumnDef,
    useReactTable,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
} from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal, Users, CheckCircle, XCircle, Clock, Ban } from "lucide-react";
import React, { useState, useMemo } from "react";
import StatsGrid, { StatsGridItem } from "@/components/composed/stats/stats-grid";
import { useAdminUsersTable } from "@/modules/admin/hooks/use-admin-users-table";
import UserFilters from "@/modules/admin/page/users/user-filters";
import UserAction from "@/modules/admin/page/users/user-action";
import UsersBulkActions from "@/modules/admin/page/users/users-bulk-actions";
import { adminApi } from "@/api/admin";
import { toast } from "sonner";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type UserRole = 'buyer' | 'artist' | 'admin';
type UserStatus = 'active' | 'suspended' | 'pending';

interface UserStatusBadgeProps {
    status: UserStatus;
}

export const statusColors: Record<
    UserStatus,
    | "default"
    | "destructive"
    | "outline"
> = {
    pending: "outline",
    active: "default",
    suspended: "destructive",
};

export const UserStatusBadge: React.FC<UserStatusBadgeProps> = ({
    status,
}) => {
    const statusLabels = {
        pending: "Pending",
        active: "Active",
        suspended: "Suspended",
    };

    return (
        <Badge
            variant={statusColors[status]}
            className="font-semibold shadow-none"
        >
            {statusLabels[status]}
        </Badge>
    );
};

interface UserRoleBadgeProps {
    role: UserRole;
}

export const roleColors: Record<
    UserRole,
    | "default"
    | "outline"
    | "destructive"
> = {
    buyer: "outline",
    artist: "default",
    admin: "destructive",
};

export const UserRoleBadge: React.FC<UserRoleBadgeProps> = ({
    role,
}) => {
    const roleLabels = {
        buyer: "Buyer",
        artist: "Artist",
        admin: "Admin",
    };

    return (
        <Badge
            variant={roleColors[role]}
            className="font-semibold shadow-none"
        >
            {roleLabels[role]}
        </Badge>
    );
};

interface UserTableProps {
    role?: 'buyer' | 'artist';
    onViewDetails?: (userId: string) => void;
}

const UserTable: React.FC<UserTableProps> = ({ role, onViewDetails }) => {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const {
        data,
        sorting,
        setSorting,
        columnFilters,
        columnVisibility,
        rowSelection,
        pagination,
        paginationInfo,
        stats: apiStats,
        onRowSelectionChange,
        onColumnFiltersChange,
        onColumnVisibilityChange,
        onPaginationChange,
        refetch,
    } = useAdminUsersTable(role);

    const handleCheckboxChange = (userId: string | undefined, isChecked: boolean, rowIndex: number) => {
        if (!userId) return;

        setSelectedIds((prevSelected) => {
            if (isChecked) {
                return [...prevSelected, userId];
            } else {
                return prevSelected.filter(id => id !== userId);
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

    const handleSelectAllChange = (isChecked: boolean) => {
        if (isChecked) {
            const allIds = data.map(user => user.id).filter((id): id is string => id !== undefined);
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

    const handleIndividualAction = async (userId: string, action: string) => {
        try {
            let response;
            switch (action) {
                case 'suspend':
                    response = await adminApi.suspendArtist(userId);
                    break;
                case 'activate':
                    // Use approveArtist API to activate suspended users
                    response = await adminApi.approveArtist(userId);
                    break;
                default:
                    toast.error("Unknown action");
                    return;
            }

            if (response.success) {
                const actionLabel = action === 'activate' ? 'activated' : `${action}d`;
                toast.success(`User ${actionLabel} successfully`);
                refetch();
            } else {
                toast.error(response.message || "Failed to update user");
            }
        } catch (error) {
            console.error("Individual action error:", error);
            toast.error("An error occurred");
        }
    };


    const columns: ColumnDef<User>[] = [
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
            id: "user-id",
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
                        User ID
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
            id: "username",
            accessorKey: "username",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Username
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => (
                <span className="font-medium">{row.original.username}</span>
            ),
            enableResizing: true,
            size: 150,
        },
        {
            id: "email",
            accessorKey: "email",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Email
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => (
                <span className="truncate max-w-[250px] block" title={row.original.email}>
                    {row.original.email}
                </span>
            ),
            enableResizing: true,
            size: 280,
        },
        {
            id: "role",
            accessorKey: "role",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Role
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => <UserRoleBadge role={row.original.role} />,
            enableResizing: true,
            size: 120,
        },
        {
            id: "status",
            accessorKey: "status",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Status
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => <UserStatusBadge status={row.original.status} />,
            enableResizing: true,
            size: 130,
        },
        {
            id: "isVerified",
            accessorKey: "isVerified",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Verified
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => (
                <Badge variant={row.original.isVerified ? "secondary" : "destructive"}>
                    {row.original.isVerified ? "Yes" : "No"}
                </Badge>
            ),
            enableResizing: true,
            size: 110,
        },
        {
            id: "termAndConditions",
            accessorKey: "termAndConditions",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    T & C
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => (
                <Badge variant={row.original.termsAccepted ? "secondary" : "destructive"}>
                    {row.original.termsAccepted ? "Yes" : "No"}
                </Badge>
            ),
            enableResizing: true,
            size: 110,
        },

        {
            id: "action",
            enableHiding: true,
            header: () => (
                <span className="font-medium">Action</span>
            ),
            cell: ({ row }) => {
                const user = row.original;
                const isActive = user.status === 'active';
                const isSuspended = user.status === 'suspended';

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />

                            {/* View Details */}
                            <DropdownMenuItem asChild>
                                {onViewDetails ? (
                                    <div
                                        className="flex items-center px-2 py-1.5 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-sm w-full"
                                        onClick={() => onViewDetails(user.id)}
                                    >
                                        View Details
                                    </div>
                                ) : (
                                    <UserAction user={user} onActionComplete={refetch} />
                                )}
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            {/* Quick Actions */}
                            {isSuspended && (
                                <DropdownMenuItem
                                    onClick={() => handleIndividualAction(user.id, 'activate')}
                                    className="cursor-pointer"
                                >
                                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                                    Activate User
                                </DropdownMenuItem>
                            )}

                            {isActive && (
                                <DropdownMenuItem
                                    onClick={() => handleIndividualAction(user.id, 'suspend')}
                                    className="cursor-pointer"
                                >
                                    <Ban className="mr-2 h-4 w-4 text-red-600" />
                                    Suspend
                                </DropdownMenuItem>
                            )}


                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
            enableResizing: true,
            size: 100,
        },
    ];

    // Create table instance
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

    // Compute stats from API response or fallback to pagination info
    const stats: StatsGridItem[] = useMemo(() => {
        const total = apiStats?.total || paginationInfo?.totalItems || 0;
        const active = apiStats?.active || 0;
        const suspended = apiStats?.suspended || 0;
        const pending = apiStats?.pending || 0;

        return [
            {
                id: 'total',
                label: 'Total Users',
                value: total.toLocaleString(),
                sublabel: 'All registered users',
                icon: <Users className="h-4 w-4" />
            },
            {
                id: 'active',
                label: 'Active',
                value: active.toLocaleString(),
                sublabel: 'Active users',
                icon: <CheckCircle className="h-4 w-4" />
            },
            {
                id: 'suspended',
                label: 'Suspended',
                value: suspended.toLocaleString(),
                sublabel: 'Suspended accounts',
                icon: <XCircle className="h-4 w-4" />
            },
            {
                id: 'pending',
                label: 'Pending',
                value: pending.toLocaleString(),
                sublabel: 'Awaiting approval',
                icon: <Clock className="h-4 w-4" />
            },
        ];
    }, [apiStats, paginationInfo]);

    return (
        <div className="w-full overflow-x-hidden space-y-4">
            <StatsGrid items={stats} />
            <UserFilters
                columnFilters={columnFilters}
                onColumnFiltersChange={onColumnFiltersChange}
                hideRoleFilter={!!role}
            />

            {/* Bulk Actions - Always visible when items are selected */}
            {selectedIds.length > 0 && (
                <UsersBulkActions
                    selectedIds={selectedIds}
                    onSuccess={refetch}
                    onClearSelection={() => {
                        setSelectedIds([]);
                        table.resetRowSelection();
                    }}
                    role={role}
                />
            )}

            <div className="rounded-lg border bg-paper shadow-sm overflow-x-hidden" >
                <DataTable
                    table={table}
                    columns={columns}
                />
            </div>
        </div>
    );
};

export default UserTable;
