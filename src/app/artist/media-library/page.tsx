import { ProtectedRoute } from "@/components/auth";
import MediaLibrary from "@/modules/artist/page/media-library/media-library";

export default function MediaLibraryPage() {
    return (
        <ProtectedRoute requiredRole="artist">
            <MediaLibrary />
        </ProtectedRoute>
    );
}

