/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import type { Artwork } from "@/api/admin/types";
import { DataTable } from "@/components/composed/table/table";
import { Badge, Button } from "@/components/ui/";
import Checkbox from "@/components/ui/checkbox";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
import { ArrowUpDown, MoreHorizontal, Image as ImageIcon, CheckCircle, FileText, AlertCircle, Flag, XCircle, Trash2 } from "lucide-react";
import React, { useState, useMemo } from "react";
import { useAdminArtworksTable } from "@/modules/admin/hooks/use-admin-artworks-table";
import ArtworksFilters from "@/modules/admin/page/artworks/artworks-filters";
import ArtworkAction from "@/modules/admin/page/artworks/artworks-action";
import BulkActions from "@/modules/admin/page/artworks/bulk-actions";
import StatsGrid, { StatsGridItem } from "@/components/composed/stats/stats-grid";
import { adminApi } from "@/api/admin";
import { toast } from "sonner";
import {
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

const ArtworksTable: React.FC = () => {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean;
        action: string;
        status?: string;
        artworkId?: string;
    }>({ open: false, action: "" });
    const [reason, setReason] = useState("");
    const [isLoading, setIsLoading] = useState(false);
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
    } = useAdminArtworksTable();

    const handleSelectAllChange = (isChecked: boolean) => {
        if (isChecked) {
            const allIds = data.map((a) => a.id).filter((id): id is string => !!id);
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

    const handleCheckboxChange = (artworkId: string | undefined, isChecked: boolean, rowIndex: number) => {
        if (!artworkId) return;

        setSelectedIds((prevSelected) => {
            if (isChecked) {
                return [...prevSelected, artworkId];
            } else {
                return prevSelected.filter(id => id !== artworkId);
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

    const actionsRequiringReason = ['flag', 'reject', 'remove', 'archive'];

    const handleIndividualAction = async (artworkId: string, action: string, status?: string, actionReason?: string) => {
        setIsLoading(true);
        try {
            const response = await adminApi.bulkUpdateArtworks([artworkId], status, action, actionReason?.trim() || undefined);
            if (response.success) {
                const actionVerb =
                    action === 'flag' ? 'flagged' :
                        action === 'unflag' ? 'unflagged' :
                            action === 'approve' ? 'approved' :
                                action === 'reject' ? 'rejected' :
                                    action === 'archive' ? 'archived' :
                                        action === 'remove' ? 'removed' : `${action}d`;

                toast.success(`Artwork ${actionVerb} successfully`);
                refetch();
                setConfirmDialog({ open: false, action: "" });
                setReason("");
            } else {
                toast.error(response.message || "Failed to update artwork");
            }
        } catch (error) {
            console.error("Individual action error:", error);
            toast.error("An error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const handleActionClick = (artworkId: string, action: string, status?: string) => {
        if (actionsRequiringReason.includes(action.toLowerCase())) {
            setReason("");
            setConfirmDialog({ open: true, action, status, artworkId });
            return;
        }
        void handleIndividualAction(artworkId, action, status);
    };

    const executeConfirmedAction = async () => {
        if (!confirmDialog.artworkId) return;

        if (actionsRequiringReason.includes(confirmDialog.action.toLowerCase()) && !reason.trim()) {
            toast.error("Please provide a reason for this action");
            return;
        }

        await handleIndividualAction(
            confirmDialog.artworkId,
            confirmDialog.action,
            confirmDialog.status,
            reason
        );
    };

    const getActionLabel = (action: string) => {
        const labels: Record<string, string> = {
            approve: "Approve",
            publish: "Publish",
            reject: "Reject",
            flag: "Flag",
            remove: "Remove",
            archive: "Archive",
            unflag: "Unflag",
        };
        return labels[action] || action;
    };

    const columns: ColumnDef<Artwork>[] = [
        {
            id: "index",
            header: "S.No",
            cell: ({ row }) => row.index + 1,
            enableResizing: false,
            size: 70,
            enableHiding: true,
        },
        {
            id: "artwork-id",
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
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Artwork ID
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ),
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    <Checkbox
                        id={`select-artwork-${row.id}`}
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
            id: "title",
            accessorKey: "title",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Title
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => <span className="font-medium">{row.original.title}</span>,
            enableResizing: true,
            size: 240,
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
            cell: ({ row }) => (
                <Badge variant={row.original.status === "published" ? "secondary" : row.original.status === "rejected" ? "destructive" : "default"}>
                    {row.original.status}
                </Badge>
            ),
            enableResizing: true,
            size: 140,
        },
        {
            id: "artist",
            accessorKey: "artist.username",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Artist
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => row.original.artist?.username || "-",
            enableResizing: true,
            size: 160,
        },
        {
            id: "orientation",
            accessorKey: "orientation",
            enableHiding: true,
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent h-auto font-medium"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Orientation
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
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
                    Created At
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
            enableResizing: true,
            size: 160,
        },
        {
            id: "actions",
            header: "Actions",
            cell: ({ row }) => {
                const artwork = row.original;
                const isFlagged = artwork.status === 'flagged';
                const isPublished = artwork.status === 'published';
                const isArchived = artwork.status === 'archived';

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
                                <ArtworkAction artwork={artwork} onActionComplete={refetch} />
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            {/* Status-based actions */}
                            {!isFlagged && (
                                <DropdownMenuItem
                                    onClick={() => handleActionClick(artwork.id, 'flag', 'flagged')}
                                    className="cursor-pointer"
                                >
                                    <Flag className="mr-2 h-4 w-4 text-yellow-600" />
                                    Flag for Review
                                </DropdownMenuItem>
                            )}

                            {isFlagged && (
                                <DropdownMenuItem
                                    onClick={() => handleActionClick(artwork.id, 'unflag', 'published')}
                                    className="cursor-pointer"
                                >
                                    <CheckCircle className="mr-2 h-4 w-4 text-blue-600" />
                                    Unflag & Publish
                                </DropdownMenuItem>
                            )}

                            {!isPublished && !isFlagged && (
                                <DropdownMenuItem
                                    onClick={() => handleActionClick(artwork.id, 'approve', 'published')}
                                    className="cursor-pointer"
                                >
                                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                                    Approve & Publish
                                </DropdownMenuItem>
                            )}

                            {!isArchived && (
                                <DropdownMenuItem
                                    onClick={() => handleActionClick(artwork.id, 'reject', 'archived')}
                                    className="cursor-pointer"
                                >
                                    <XCircle className="mr-2 h-4 w-4 text-red-600" />
                                    Reject & Archive
                                </DropdownMenuItem>
                            )}

                            <DropdownMenuSeparator />

                            {/* Remove action */}
                            <DropdownMenuItem
                                onClick={() => handleActionClick(artwork.id, 'remove', 'removed')}
                                className="cursor-pointer text-red-600 focus:text-red-600"
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Remove
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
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
        const total = apiStats?.total || paginationInfo?.totalItems || 0;
        const published = apiStats?.published || 0;
        const draft = apiStats?.draft || 0;
        const flagged = apiStats?.flagged || 0;

        return [
            {
                id: "total-artworks",
                label: "Total Artworks",
                value: total.toLocaleString(),
                sublabel: "All artworks",
                icon: <ImageIcon className="h-4 w-4" />
            },
            {
                id: "published",
                label: "Published",
                value: published.toLocaleString(),
                sublabel: "Live on platform",
                icon: <CheckCircle className="h-4 w-4" />
            },
            {
                id: "draft",
                label: "Drafts",
                value: draft.toLocaleString(),
                sublabel: "Awaiting publication",
                icon: <FileText className="h-4 w-4" />
            },
            {
                id: "flagged",
                label: "Flagged",
                value: flagged.toLocaleString(),
                sublabel: "Requires review",
                icon: <AlertCircle className="h-4 w-4" />
            }
        ];
    }, [apiStats, paginationInfo]);

    return (
        <div className="w-full overflow-x-hidden space-y-4">
            <StatsGrid items={stats} />
            <ArtworksFilters columnFilters={columnFilters} onColumnFiltersChange={onColumnFiltersChange} />

            {/* Bulk Actions - Always visible when items are selected */}
            {selectedIds.length > 0 && (
                <BulkActions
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

            <Dialog open={confirmDialog.open} onOpenChange={(open) => {
                if (!open) {
                    setReason("");
                    setConfirmDialog({ open: false, action: "" });
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm Action</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to {getActionLabel(confirmDialog.action).toLowerCase()} this artwork?
                            {actionsRequiringReason.includes(confirmDialog.action.toLowerCase()) && " Please provide a reason for this action."}
                            {!actionsRequiringReason.includes(confirmDialog.action.toLowerCase()) && " This action cannot be undone."}
                        </DialogDescription>
                    </DialogHeader>

                    {actionsRequiringReason.includes(confirmDialog.action.toLowerCase()) && (
                        <div className="space-y-2 py-4">
                            <Label htmlFor="individual-reason">Reason *</Label>
                            <Textarea
                                id="individual-reason"
                                placeholder="Please provide a reason for this action (e.g., violation of community guidelines, inappropriate content, etc.)"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                rows={4}
                                required
                            />
                        </div>
                    )}

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setConfirmDialog({ open: false, action: "" })}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={executeConfirmedAction}
                            disabled={isLoading}
                            variant={confirmDialog.action === "remove" ? "danger" : "primary"}
                        >
                            {isLoading ? "Processing..." : `Confirm ${getActionLabel(confirmDialog.action)}`}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ArtworksTable;


