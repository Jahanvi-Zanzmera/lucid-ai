"use client";

import { useAuth } from "@/store/providers/auth-provider";
import ArtistProfileOverview from "./artist-profile-overview";
import BuyerProfileOverview from "./buyer-profile-overview";
import { UserProfile } from "@/api/common/profile-types";

interface ProfileOverviewProps {
    refreshTrigger?: number;
    userType?: "artist" | "buyer";
    userId?: string;
    userProfile?: UserProfile;
}

export default function ProfileOverview({ refreshTrigger, userType, userId, userProfile }: ProfileOverviewProps) {
    const { currentUser } = useAuth();


    const role = userType || userProfile?.role || currentUser?.role;

    if (role === "artist") {
        return <ArtistProfileOverview refreshTrigger={refreshTrigger} userId={userId} userProfile={userProfile} />;
    }

    return <BuyerProfileOverview refreshTrigger={refreshTrigger} userId={userId} userProfile={userProfile} />;
}
