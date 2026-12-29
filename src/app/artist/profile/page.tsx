import { ProtectedRoute } from "@/components/auth";
import ProfileView from "@/modules/artist/page/profile/profile-view";

export default function ArtistProfileRoute() {
    return (
        <ProtectedRoute requiredRole="artist">
            <ProfileView />
        </ProtectedRoute>
    );
}

