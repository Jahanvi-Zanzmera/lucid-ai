/* eslint-disable @typescript-eslint/no-explicit-any */
import { UserProfile } from "@/api/common/profile-types";

export interface ArtistProfileOverviewProps {
    refreshTrigger?: number;
    userId?: string;
    userProfile?: UserProfile;
}

export interface AvatarComponentProps {
    user: any;
    className: string;
}

export interface SocialMediaIconData {
    icon: any;
    isCustom?: boolean;
}
