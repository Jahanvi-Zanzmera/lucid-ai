/* eslint-disable @typescript-eslint/no-explicit-any */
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
import { CheckCircle2, XCircle, Flag, Trash2, MoreHorizontal, Loader } from "lucide-react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface BulkActionsProps {
    selectedIds: string[];
    onSuccess: () => void;
    onClearSelection: () => void;
}

export default function BulkActions({ selectedIds, onSuccess, onClearSelection }: BulkActionsProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [reason, setReason] = useState("");
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean;
        action: string;
        status?: string;
    }>({ open: false, action: "" });

    const handleBulkAction = async (action: string, status?: string) => {
        if (selectedIds.length === 0) {
            toast.error("Please select at least one artwork");
            return;
        }

        setReason(""); // Reset reason when opening dialog
        setConfirmDialog({ open: true, action, status });
    };

    const executeAction = async () => {
        if (selectedIds.length === 0) return;

        // Validate reason for actions that require it
        const actionsRequiringReason = ['reject', 'flag', 'remove', 'archive'];
        if (actionsRequiringReason.includes(confirmDialog.action.toLowerCase()) && !reason.trim()) {
            toast.error("Please provide a reason for this action");
            return;
        }

        setIsLoading(true);
        try {
            const response: any = await adminApi.bulkUpdateArtworks(
                selectedIds,
                confirmDialog.status,
                confirmDialog.action,
                reason.trim() || undefined
            );

            if (response.success) {
                toast.success(
                    `Successfully ${confirmDialog.action}d ${response.data.updatedCount} artwork(s)`
                );
                onSuccess();
                onClearSelection();
                setReason("");
                setConfirmDialog({ open: false, action: "" });
            } else {
                toast.error(response.message || "Failed to update artworks");
            }
        } catch (error) {
            console.error("Bulk action error:", error);
            toast.error("An error occurred while updating artworks");
        } finally {
            setIsLoading(false);
        }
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

    const requiresReason = (action: string): boolean => {
        return ['reject', 'flag', 'remove', 'archive'].includes(action.toLowerCase());
    };

    if (selectedIds.length === 0) {
        return null;
    }

    return (
        <>
            <div className="flex items-center gap-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <span className="text-sm font-medium text-blue-900">
                    {selectedIds.length} artwork(s) selected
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
                            onClick={() => handleBulkAction("approve", "published")}
                            className="cursor-pointer"
                        >
                            <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />
                            Approve & Publish
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleBulkAction("reject", "archived")}
                            className="cursor-pointer"
                        >
                            <XCircle className="h-4 w-4 mr-2 text-red-600" />
                            Reject & Archive
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleBulkAction("flag", "flagged")}
                            className="cursor-pointer"
                        >
                            <Flag className="h-4 w-4 mr-2 text-yellow-600" />
                            Flag for Review
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleBulkAction("unflag", "published")}
                            className="cursor-pointer"
                        >
                            <CheckCircle2 className="h-4 w-4 mr-2 text-blue-600" />
                            Unflag & Publish
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => handleBulkAction("remove", "removed")}
                            className="cursor-pointer text-red-600"
                        >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Remove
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

            <Dialog open={confirmDialog.open} onOpenChange={(open) => {
                if (!open) {
                    setReason("");
                    setConfirmDialog({ open: false, action: "" });
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm Bulk Action</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to {getActionLabel(confirmDialog.action).toLowerCase()} {selectedIds.length} artwork(s)?
                            {requiresReason(confirmDialog.action) && " Please provide a reason for this action."}
                            {!requiresReason(confirmDialog.action) && " This action cannot be undone."}
                        </DialogDescription>
                    </DialogHeader>
                    {requiresReason(confirmDialog.action) && (
                        <div className="space-y-2 py-4">
                            <Label htmlFor="reason">Reason *</Label>
                            <Textarea
                                id="reason"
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
                            onClick={executeAction}
                            disabled={isLoading}
                            variant={confirmDialog.action === "remove" ? "danger" : "primary"}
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

