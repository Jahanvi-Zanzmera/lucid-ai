import ProfileOverview from "@/components/composed/profile/profile-overview";
import { UserProfile } from "@/api/common/profile-types";
import ProjectsGrid from "@/components/composed/profile/projects-grid";

interface ProfileViewProps {
    userId?: string;
    userProfile?: UserProfile;
}

export default function ProfileView({ userId, userProfile }: ProfileViewProps = {}) {
    return (
        <div className="w-full bg-paper min-h-screen">
            <ProfileOverview userId={userId} userProfile={userProfile} />
            <ProjectsGrid artistId={userId} />
        </div>
    );
}

