"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/providers/auth-provider";
import { Loader } from "../ui/loaders";

interface ProtectedRouteProps {
    children: React.ReactNode;
    requiredRole?: string;
    fallback?: React.ReactNode;
}

/**
 * ProtectedRoute (client)
 *
 * Simplified to rely on AuthProvider for auth state and token refresh.
 * This avoids double-fetch and flicker on page refresh.
 */
export default function ProtectedRoute({
    children,
    requiredRole,
    fallback = <Loader size="lg" />
}: ProtectedRouteProps) {
    const { isAuthenticated, currentUser, isLoading } = useAuth();
    const router = useRouter();

    // Redirects happen only when provider finished initializing
    useEffect(() => {
        if (isLoading) return;
        if (!isAuthenticated) {
            router.replace("/signin");
            return;
        }
        // Check if terms are accepted
        if (currentUser && currentUser.termsAccepted === false) {
            const email = currentUser.email || "";
            router.replace(`/general-terms-of-service?email=${encodeURIComponent(email)}`);
            return;
        }
        if (requiredRole && currentUser && currentUser.role !== requiredRole) {
            router.replace("/unauthorized");
            return;
        }
    }, [isAuthenticated, currentUser, requiredRole, isLoading, router]);

    // While provider is initializing, show fallback
    if (isLoading) return <>{fallback}</>;

    // If not authenticated/authorized, render nothing while redirecting
    if (!isAuthenticated) return null;
    if (requiredRole && currentUser && currentUser.role !== requiredRole) return null;

    return <>{children}</>;
}

// Higher-order component for easier usage
export function withAuth<P extends object>(
    Component: React.ComponentType<P>,
    options?: { requiredRole?: string; fallback?: React.ReactNode }
) {
    return function AuthenticatedComponent(props: P) {
        return (
            <ProtectedRoute
                requiredRole={options?.requiredRole}
                fallback={options?.fallback ?? <Loader size="lg"  />}
            >
                <Component {...props} />
            </ProtectedRoute>
        );
    };
}
