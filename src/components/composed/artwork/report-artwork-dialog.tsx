"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { commonApi } from "@/api/common";
import type { ReportArtworkRequest } from "@/api/common/types";

interface ReportArtworkDialogProps {
    artworkId: string;
    artworkTitle?: string;
}

const REPORT_REASONS = [
    { value: "inappropriate", label: "Inappropriate Content" },
    { value: "copyright", label: "Copyright Infringement" },
    { value: "spam", label: "Spam or Misleading" },
    { value: "violence", label: "Violence or Harmful Content" },
    { value: "nudity", label: "Nudity or Sexual Content" },
    { value: "hate_speech", label: "Hate Speech" },
    { value: "other", label: "Other" },
] as const;

export default function ReportArtworkDialog({
    artworkId,
    artworkTitle,
}: ReportArtworkDialogProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [reason, setReason] = useState<ReportArtworkRequest["reason"] | "">("");
    const [description, setDescription] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!reason) {
            toast.error("Please select a reason", {
                description: "You must select a reason for reporting this artwork",
            });
            return;
        }

        setIsSubmitting(true);

        try {
            await commonApi.reportArtwork({
                artworkId,
                reason: reason as ReportArtworkRequest["reason"],
                description: description.trim() || undefined,
            });

            toast.success("Report submitted successfully", {
                description: "Thank you for helping us maintain a safe community",
            });

            // Reset form and close dialog
            setReason("");
            setDescription("");
            setIsOpen(false);
        } catch (error: unknown) {
            console.error("Error reporting artwork:", error);

            // Extract error message - ApiError extends Error
            let errorMessage = "Failed to submit report. Please try again.";

            if (error instanceof Error) {
                errorMessage = error.message;
            } else if (error && typeof error === "object" && "message" in error) {
                const msg = (error as { message: unknown }).message;
                if (typeof msg === "string") {
                    errorMessage = msg;
                }
            }

            // Show toast notification
            toast.error("Failed to submit report", {
                description: errorMessage,
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOpenChange = (open: boolean) => {
        if (!open && !isSubmitting) {
            // Reset form when closing
            setReason("");
            setDescription("");
        }
        setIsOpen(open);
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 text-night-sky border-none hover:text-tangerine transition-colors"
                >
                    <Flag className="h-4 w-4" />
                    Report
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Report Artwork</DialogTitle>
                    <DialogDescription>
                        {artworkTitle
                            ? `Report "${artworkTitle}" for violating community guidelines`
                            : "Help us understand what's wrong with this artwork"}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label
                            htmlFor="reason"
                            className="text-sm font-medium text-night-sky"
                        >
                            Reason <span className="text-red-500">*</span>
                        </label>
                        <Select
                            value={reason}
                            onValueChange={(value) =>
                                setReason(value as ReportArtworkRequest["reason"])
                            }
                            disabled={isSubmitting}
                        >
                            <SelectTrigger id="reason">
                                <SelectValue placeholder="Select a reason" />
                            </SelectTrigger>
                            <SelectContent>
                                {REPORT_REASONS.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <label
                            htmlFor="description"
                            className="text-sm font-medium text-night-sky"
                        >
                            Additional Details (Optional)
                        </label>
                        <textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Provide any additional information that might help us review this report..."
                            className="w-full min-h-[100px] rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-y"
                            maxLength={500}
                            disabled={isSubmitting}
                        />
                        <p className="text-xs text-grey text-right">
                            {description.length}/500 characters
                        </p>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="tangerine"
                            disabled={isSubmitting || !reason}
                        >
                            {isSubmitting ? "Submitting..." : "Submit Report"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

