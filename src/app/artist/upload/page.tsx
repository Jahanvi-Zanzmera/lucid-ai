"use client";

import UploadArtPage from "@/modules/artist/page/art/upload-art";
import ProtectedLayout from "@/components/layout/protected-layout";

export default function ArtistUploadPage() {
    return (
        <ProtectedLayout requiredRole="artist">
            <UploadArtPage />
        </ProtectedLayout>
    );
}
