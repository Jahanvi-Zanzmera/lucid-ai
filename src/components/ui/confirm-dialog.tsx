"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import { Checkbox } from "./checkbox";

interface ConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title?: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    loading?: boolean;
    variant?: "default" | "danger";
    icon?: React.ReactNode;
    requireAcknowledge?: boolean;
    confirmHint?: string; // e.g. "DELETE" to type
    warningText?: string; // Additional warning/info text to display prominently
}

export function ConfirmDialog({
    open,
    onOpenChange,
    title = "Are you sure?",
    description = "This action cannot be undone.",
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    onConfirm,
    loading = false,
    variant = "default",
    icon,
    requireAcknowledge = false,
    confirmHint,
    warningText,
}: ConfirmDialogProps) {
    const [acknowledged, setAcknowledged] = React.useState(false);
    const [confirmInput, setConfirmInput] = React.useState("");

    // Reset internal state each time the dialog opens
    React.useEffect(() => {
        if (open) {
            setAcknowledged(false);
            setConfirmInput("");
        }
    }, [open]);

    const confirmDisabled =
        loading ||
        (requireAcknowledge && !acknowledged) ||
        (!!confirmHint && confirmInput.trim() !== confirmHint);

    // Prevent body scroll when dialog is open
    React.useEffect(() => {
        if (open) {
            // Prevent scrolling on body and html - Use setTimeout to ensure we override any library styles (like Radix or Lenis)
            const timer = setTimeout(() => {
                const originalBodyOverflow = document.body.style.overflow;
                const originalHtmlOverflow = document.documentElement.style.overflow;
                const originalBodyPosition = document.body.style.position;
                const originalBodyWidth = document.body.style.width;
                const originalBodyHeight = document.body.style.height;
                // Also capture padding right to prevent layout shift
                const originalPaddingRight = document.body.style.paddingRight;
                const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

                document.body.style.overflow = "hidden";
                document.documentElement.style.overflow = "hidden";
                document.body.style.position = "fixed";
                document.body.style.width = "100%";
                document.body.style.height = "100%";

                // Add padding to prevent layout shift when scrollbar disappears
                if (scrollbarWidth > 0) {
                    document.body.style.paddingRight = `${scrollbarWidth}px`;
                }

                // Cleanup function
                return () => {
                    document.body.style.overflow = originalBodyOverflow;
                    document.documentElement.style.overflow = originalHtmlOverflow;
                    document.body.style.position = originalBodyPosition;
                    document.body.style.width = originalBodyWidth;
                    document.body.style.height = originalBodyHeight;
                    document.body.style.paddingRight = originalPaddingRight;
                };
            }, 10); // Small delay to partialy bypass Radix's lock

            return () => {
                clearTimeout(timer);
                // We can't easily clean up the styles set inside timeout here if it hasn't run, 
                // but usually unmount handles it. Check logic below.
                // Actually, if we return a cleanup function from the timeout, we need to store it.
            };
        }
    }, [open]);

    // We need to manage cleanup statefully since the timeout closure complicates returning the cleanup function directly from useEffect
    React.useEffect(() => {
        if (!open) return;
        
        const originalStyles = {
            overflow: document.body.style.overflow,
            htmlOverflow: document.documentElement.style.overflow,
            position: document.body.style.position,
            width: document.body.style.width,
            height: document.body.style.height,
            paddingRight: document.body.style.paddingRight
        };

        const timer = setTimeout(() => {
            const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
            
            document.body.style.overflow = "hidden";
            document.documentElement.style.overflow = "hidden";
            document.body.style.position = "fixed";
            document.body.style.width = "100%";
            document.body.style.height = "100%";
            
            if (scrollbarWidth > 0) {
                document.body.style.paddingRight = `${scrollbarWidth}px`;
            }
        }, 50);

        return () => {
            clearTimeout(timer);
            // Verify if we should restore. If the dialog was open long enough for styles to apply, we must restore.
            // Since we captured originals *at mount*, we can restore them.
            // However, resetting blindly might be bad if we didn't set them yet? 
            // Better to rely on the fact that if open becomes false, we want to restore.
            // Limitation: If Radix overrides styles *after* we restore, it might be messy.
            // But Radix usually cleans up its own mess. We just need to clean up ours.
            
           // We only restore if we actually changed them. 
           // Simpler approach: Just force restore to what we captured.
           document.body.style.overflow = originalStyles.overflow;
           document.documentElement.style.overflow = originalStyles.htmlOverflow;
           document.body.style.position = originalStyles.position;
           document.body.style.width = originalStyles.width;
           document.body.style.height = originalStyles.height;
           document.body.style.paddingRight = originalStyles.paddingRight;
        };
    }, [open]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent 
                className="sm:max-w-lg overscroll-contain touch-pan-y"
                onWheel={(e) => e.stopPropagation()}
                onTouchMove={(e) => e.stopPropagation()}
            >
                <DialogHeader>
                    <div className="flex items-start gap-3">
                        <div
                            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${variant === "danger"
                                    ? "bg-red-100 text-red-600"
                                    : "bg-primary/10 text-primary"
                                }`}
                        >
                            {icon ?? <AlertTriangle className="h-5 w-5" />}
                        </div>
                        <div className="space-y-1">
                            <DialogTitle className="leading-6">{title}</DialogTitle>
                            {description && <DialogDescription>{description}</DialogDescription>}
                        </div>
                    </div>
                </DialogHeader>
                {warningText && (
                    <div className={`rounded-md border px-3 py-2 text-sm ${variant === 'danger'
                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                        : 'border-blue-200 bg-blue-50 text-blue-800'
                        }`}>
                        {warningText}
                    </div>
                )}
                {variant === 'danger' && !warningText && (
                    <div className="rounded-md border border-red-200 bg-red-50 text-red-700 px-3 py-2 text-sm">
                        This is a destructive action. Data will be permanently removed and cannot be recovered.
                    </div>
                )}
                {requireAcknowledge && (
                    <label className="mt-4 flex items-start gap-2 text-sm">
                        <Checkbox
                            id="acknowledge-checkbox"
                            label=""
                            checked={acknowledged}
                            onChange={(e) => setAcknowledged(e.target.checked)}
                            aria-label="I understand the consequences of this action."
                        />
                        <span>I understand the consequences of this action.</span>
                    </label>
                )}
                {!!confirmHint && (
                    <div className="mt-3">
                        <label className="text-sm font-medium">
                            Type &quot;{confirmHint}&quot; to confirm
                        </label>
                        <input
                            className="mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-200"
                            value={confirmInput}
                            onChange={(e) => setConfirmInput(e.target.value)}
                            placeholder={confirmHint}
                        />
                    </div>
                )}
                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="outline" type="button" onClick={() => onOpenChange(false)} disabled={loading}>
                        {cancelLabel}
                    </Button>
                    <Button
                        variant={variant === 'danger' ? 'danger' : 'primary'}
                        type="button"
                        onClick={onConfirm}
                        disabled={confirmDisabled}
                    >
                        {confirmLabel}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default ConfirmDialog;


