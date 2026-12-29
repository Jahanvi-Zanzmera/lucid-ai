/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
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
import { adminApi } from "@/api/admin";
import { CheckCircle2, XCircle, MoreHorizontal, Loader } from "lucide-react";
import { toast } from "sonner";

interface UsersBulkActionsProps {
    selectedIds: string[];
    onSuccess: () => void;
    onClearSelection: () => void;
    role?: 'buyer' | 'artist';
}

export default function UsersBulkActions({ selectedIds, onSuccess, onClearSelection, role }: UsersBulkActionsProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean;
        action: string;
    }>({ open: false, action: "" });

    const handleBulkAction = async (action: "suspend" | "activate") => {
        if (selectedIds.length === 0) {
            toast.error("Please select at least one user");
            return;
        }

        setConfirmDialog({ open: true, action });
    };

    const executeAction = async () => {
        if (selectedIds.length === 0) return;

        setIsLoading(true);
        try {
            // Execute action for each user
            const promises = selectedIds.map(async (id) => {
                switch (confirmDialog.action) {
                    case "suspend":
                        return adminApi.suspendArtist(id);
                    case "activate":
                        // Use approveArtist API to activate suspended users
                        return adminApi.approveArtist(id);
                    default:
                        throw new Error(`Unknown action: ${confirmDialog.action}`);
                }
            });

            const results = await Promise.allSettled(promises);
            const successful = results.filter(r => r.status === 'fulfilled').length;
            const failed = results.filter(r => r.status === 'rejected').length;

            if (successful > 0) {
                const actionLabel = confirmDialog.action === 'activate' ? 'activated' : `${confirmDialog.action}d`;
                toast.success(
                    `Successfully ${actionLabel} ${successful} user(s)${failed > 0 ? ` (${failed} failed)` : ''}`
                );
                onSuccess();
                onClearSelection();
                setConfirmDialog({ open: false, action: "" });
            } else {
                toast.error("Failed to update users");
            }
        } catch (error) {
            console.error("Bulk action error:", error);
            toast.error("An error occurred while updating users");
        } finally {
            setIsLoading(false);
        }
    };

    const getActionLabel = (action: string) => {
        const labels: Record<string, string> = {
            suspend: "Suspend",
            activate: "Activate",
        };
        return labels[action] || action;
    };

    if (selectedIds.length === 0) {
        return null;
    }

    return (
        <>
            <div className="flex items-center gap-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <span className="text-sm font-medium text-blue-900">
                    {selectedIds.length} user(s) selected
                </span>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" disabled={isLoading}>
                            <MoreHorizontal className="h-4 w-4 mr-2" />
                            Bulk Actions
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => handleBulkAction("activate")}
                            className="cursor-pointer"
                        >
                            <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />
                            Activate Users
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleBulkAction("suspend")}
                            className="cursor-pointer"
                        >
                            <XCircle className="h-4 w-4 mr-2 text-red-600" />
                            Suspend Users
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClearSelection}
                    disabled={isLoading}
                >
                    Clear Selection
                </Button>
            </div>

            <Dialog open={confirmDialog.open} onOpenChange={(open) => !open && setConfirmDialog({ open: false, action: "" })}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm Bulk Action</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to {getActionLabel(confirmDialog.action).toLowerCase()} {selectedIds.length} user(s)?
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setConfirmDialog({ open: false, action: "" })}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={executeAction}
                            disabled={isLoading}
                            variant={confirmDialog.action === "suspend" ? "danger" : "primary"}
                        >
                            {isLoading ? (
                                <>
                                    <Loader className="h-4 w-4 mr-2 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                `Confirm ${getActionLabel(confirmDialog.action)}`
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

