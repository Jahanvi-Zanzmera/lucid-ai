"use client";

import { ReactNode } from "react";
import { toast as sonnerToast } from "sonner";

type ToastAction = {
    label: string;
    onClick: () => void;
};

export type ToastArgs = {
    title: ReactNode;
    description?: ReactNode;
    duration?: number;
    variant?: "default" | "destructive";
    action?: ToastAction;
};

const showToast = ({ title, description, duration, variant, action }: ToastArgs) =>
    sonnerToast(title, {
        description,
        duration,
        action,
        className: variant === "destructive" ? "sonner-toast-error" : undefined,
    });

export function useToast() {
    return {
        toast: showToast,
        dismiss: sonnerToast.dismiss,
    };
}

export { showToast as toast };


