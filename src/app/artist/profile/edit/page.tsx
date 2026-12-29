import { ProtectedLayout } from "@/components/layout";
import ArtistProfileEdit from "@/modules/artist/page/profile/profile-edit";

export default function ArtistEditProfileRoute() {
    return (
        <ProtectedLayout requiredRole="artist">
            <ArtistProfileEdit />
        </ProtectedLayout>
    );
}


