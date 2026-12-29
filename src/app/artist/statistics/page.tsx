import { ProtectedRoute } from "@/components/auth";
import ArtistStatistics from "@/modules/artist/page/statistics/dashboard";

export default function ArtistDashboardRoute() {
    return (
        <ProtectedRoute requiredRole="artist">
            <ArtistStatistics />
        </ProtectedRoute>
    );
}
