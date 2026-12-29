import { ProtectedRoute } from "@/components/auth";
import AdminProfileView from "@/modules/admin/page/profile/profile-view";

export default function AdminSettingsPage() {
    return (
        <ProtectedRoute requiredRole="admin">
            <AdminProfileView />
        </ProtectedRoute>
    );
}

