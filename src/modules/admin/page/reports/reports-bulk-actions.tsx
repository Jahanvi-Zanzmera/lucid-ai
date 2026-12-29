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

interface ReportsBulkActionsProps {
    selectedIds: string[];
    onSuccess: () => void;
    onClearSelection: () => void;
}

export default function ReportsBulkActions({ selectedIds, onSuccess, onClearSelection }: ReportsBulkActionsProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean;
        status: string;
    }>({ open: false, status: "" });

    const handleBulkAction = async (status: string) => {
        if (selectedIds.length === 0) {
            toast.error("Please select at least one report");
            return;
        }

        setConfirmDialog({ open: true, status });
    };

    const executeAction = async () => {
        if (selectedIds.length === 0) return;

        setIsLoading(true);
        try {
            // Update each report individually
            const promises = selectedIds.map(id =>
                adminApi.updateReportStatus(id, confirmDialog.status)
            );

            const results = await Promise.allSettled(promises);
            const successful = results.filter(r => r.status === 'fulfilled').length;
            const failed = results.filter(r => r.status === 'rejected').length;

            if (successful > 0) {
                toast.success(
                    `Successfully updated ${successful} report(s) to ${confirmDialog.status}${failed > 0 ? ` (${failed} failed)` : ''}`
                );
                onSuccess();
                onClearSelection();
                setConfirmDialog({ open: false, status: "" });
            } else {
                toast.error("Failed to update reports");
            }
        } catch (error) {
            console.error("Bulk action error:", error);
            toast.error("An error occurred while updating reports");
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusLabel = (status: string) => {
        const labels: Record<string, string> = {
            resolved: "Resolved",
            dismissed: "Dismissed",
            pending: "Pending",
        };
        return labels[status] || status;
    };

    if (selectedIds.length === 0) {
        return null;
    }

    return (
        <>
            <div className="flex items-center gap-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <span className="text-sm font-medium text-blue-900">
                    {selectedIds.length} report(s) selected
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
                            onClick={() => handleBulkAction("resolved")}
                            className="cursor-pointer"
                        >
                            <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />
                            Mark as Resolved
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleBulkAction("dismissed")}
                            className="cursor-pointer"
                        >
                            <XCircle className="h-4 w-4 mr-2 text-gray-600" />
                            Dismiss Reports
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleBulkAction("pending")}
                            className="cursor-pointer"
                        >
                            <MoreHorizontal className="h-4 w-4 mr-2 text-yellow-600" />
                            Mark as Pending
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

            <Dialog open={confirmDialog.open} onOpenChange={(open) => !open && setConfirmDialog({ open: false, status: "" })}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm Bulk Action</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to mark {selectedIds.length} report(s) as {getStatusLabel(confirmDialog.status).toLowerCase()}?
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setConfirmDialog({ open: false, status: "" })}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={executeAction}
                            disabled={isLoading}
                            variant="primary"
                        >
                            {isLoading ? (
                                <>
                                    <Loader className="h-4 w-4 mr-2 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                `Confirm ${getStatusLabel(confirmDialog.status)}`
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

