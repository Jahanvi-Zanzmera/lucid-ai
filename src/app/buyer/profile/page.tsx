import { ProtectedRoute } from "@/components/auth";
import ProfileView from "@/modules/buyer/page/profile/profile-view";

export default function ProfileViewPage() {
    return (
        <ProtectedRoute requiredRole="buyer">
            <ProfileView />
        </ProtectedRoute>
    );
}
