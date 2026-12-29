"use client";

import { ReactNode } from "react";
import { ProtectedRoute } from "@/components/auth";

interface ProtectedLayoutProps {
    children: ReactNode;
    requiredRole?: string;
    fallback?: ReactNode;
}

/**
 * ProtectedLayout component
 * Wraps content in a ProtectedRoute to ensure authentication
 * Layout styling is handled by the parent AppLayout component
 */
export default function ProtectedLayout({
    children,
    requiredRole,
    fallback
}: ProtectedLayoutProps) {
    return (
        <ProtectedRoute
            requiredRole={requiredRole}
            fallback={fallback}
        >
            {children}
        </ProtectedRoute>
    );
}