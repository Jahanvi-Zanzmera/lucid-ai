"use client";

import { useState } from "react";
import { toast } from "sonner";
import { adminApi } from "@/api/admin";
import type { Report } from "@/api/admin/types";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, XCircle, Settings, Eye } from "lucide-react";

interface ReportsActionProps {
    report: Report;
    onUpdate: () => void;
}

export default function ReportsAction({ report, onUpdate }: ReportsActionProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [status, setStatus] = useState<"pending" | "resolved" | "dismissed">(report.status);
    const [isUpdating, setIsUpdating] = useState(false);

    const handleUpdateStatus = async () => {
        if (status === report.status) {
            setIsOpen(false);
            return;
        }

        setIsUpdating(true);
        try {
            await adminApi.updateReportStatus(report.id, status);
            toast.success("Report status updated successfully");
            onUpdate();
            setIsOpen(false);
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

    const getStatusColor = (status: string) => {
        switch (status) {
            case "pending":
                return "text-yellow-600 bg-yellow-100";
            case "resolved":
                return "text-green-600 bg-green-100";
            case "dismissed":
                return "text-gray-600 bg-gray-100";
            default:
                return "text-gray-600 bg-gray-100";
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "resolved":
                return <CheckCircle2 className="h-4 w-4" />;
            case "dismissed":
                return <XCircle className="h-4 w-4" />;
            default:
                return <Eye className="h-4 w-4" />;
        }
    };

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                        {getStatusIcon(report.status)}
                        <span className="ml-1 capitalize">{report.status}</span>
                    </span>
                    <Settings className="h-4 w-4" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
                <div className="space-y-4">
                    <div>
                        <h4 className="font-medium text-sm mb-2">Update Report Status</h4>
                        <p className="text-xs text-gray-600 mb-3">
                            Change the status of this report. Resolved means the issue was addressed, dismissed means the report was found invalid.
                        </p>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-medium">Status</label>
                        <Select value={status} onValueChange={(value) => setStatus(value as "pending" | "resolved" | "dismissed")}>
                            <SelectTrigger className="h-9">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="resolved">Resolved</SelectItem>
                                <SelectItem value="dismissed">Dismissed</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex gap-2 pt-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsOpen(false)}
                            disabled={isUpdating}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateStatus}
                            disabled={isUpdating || status === report.status}
                            size="sm"
                            className="flex-1"
                        >
                            {isUpdating ? "Updating..." : "Update"}
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}

