"use client";

import { ProtectedRoute } from "@/components/auth";
import SidebarLayout from "@/components/layout/sidebar-layout";
import dynamic from "next/dynamic";

// Dynamic import to avoid SSR hydration issues
const AdminLuciButton = dynamic(
    () => import("@/components/composed/luci/admin-luci-button"),
    { ssr: false }
);

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ProtectedRoute requiredRole="admin">
            <SidebarLayout>
                {children}
                {/* Admin AI Assistant */}
                <AdminLuciButton />
            </SidebarLayout>
        </ProtectedRoute>
    );
}
