"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MoreHorizontal, Eye, Settings } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "@/api/admin";
import type { Report } from "@/api/admin/types";
import ReportDetailsModal from "./report-details-modal";

interface ReportsTableActionsProps {
    report: Report;
    onUpdate: () => void;
}

export default function ReportsTableActions({
    report,
    onUpdate
}: ReportsTableActionsProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isStatusPopoverOpen, setIsStatusPopoverOpen] = useState(false);
    const [status, setStatus] = useState<"pending" | "resolved" | "dismissed">(report.status);
    const [isUpdating, setIsUpdating] = useState(false);

    // Sync status when report changes
    useEffect(() => {
        setStatus(report.status);
    }, [report.status]);

    const handleViewDetails = () => {
        setIsModalOpen(true);
        setMenuOpen(false);
    };

    const handleStatusUpdateClick = () => {
        setIsStatusPopoverOpen(true);
        setMenuOpen(false);
    };

    const handleUpdateStatus = async () => {
        if (status === report.status) {
            setIsStatusPopoverOpen(false);
            return;
        }

        setIsUpdating(true);
        try {
            await adminApi.updateReportStatus(report.id, status);
            toast.success("Report status updated successfully");
            onUpdate();
            setIsStatusPopoverOpen(false);
        } catch (error) {
            console.error("Error updating report status:", error);
            const errorMessage = error instanceof Error ? error.message : "Failed to update report status";
            toast.error("Failed to update report status", {
                description: errorMessage,
            });
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <>
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                    <DropdownMenuItem onClick={handleViewDetails}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleStatusUpdateClick}>
                        <Settings className="mr-2 h-4 w-4" />
                        Update Status
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <ReportDetailsModal
                reportId={report.id}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />

            <Dialog open={isStatusPopoverOpen} onOpenChange={setIsStatusPopoverOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Update Report Status</DialogTitle>
                        <DialogDescription>
                            Change the status of this report. Resolved means the issue was addressed, dismissed means the report was found invalid.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Status</label>
                            <Select value={status} onValueChange={(value) => setStatus(value as "pending" | "resolved" | "dismissed")}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="resolved">Resolved</SelectItem>
                                    <SelectItem value="dismissed">Dismissed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsStatusPopoverOpen(false)}
                            disabled={isUpdating}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateStatus}
                            disabled={isUpdating || status === report.status}
                        >
                            {isUpdating ? "Updating..." : "Update Status"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

