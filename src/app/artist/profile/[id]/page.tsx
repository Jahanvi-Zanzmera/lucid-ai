"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { userApi } from "@/api/user";
import { UserProfile } from "@/api/common/profile-types";
import ProfileView from "@/modules/artist/page/profile/profile-view";
import { toast } from "sonner";
import Loader from "@/components/ui/loader";

export default function ArtistProfileByIdRoute() {
    const params = useParams();
    const artistId = params?.id as string;
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchUserProfile = async () => {
            if (!artistId) {
                setIsLoading(false);
                setError("Artist ID is required");
                return;
            }

            try {
                setIsLoading(true);
                setError(null);
                const response = await userApi.getUserById(artistId);

                if (response.success && response.data) {
                    // Check if the user is an artist
                    if (response.data.role !== 'artist') {
                        setError("This user is not an artist");
                        toast.error("This user is not an artist");
                    } else {
                        setUserProfile(response.data);
                    }
                } else {
                    setError(response.message || 'Failed to fetch artist profile');
                    toast.error(response.message || 'Failed to fetch artist profile');
                }
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Error fetching artist profile';
                setError(errorMessage);
                toast.error(errorMessage);
                console.error('Error fetching artist profile:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserProfile();
    }, [artistId]);

    if (isLoading) {
        return (
            <div className="bg-paper min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader  />
                </div>
            </div>
        );
    }

    if (error || !userProfile) {
        return (
            <div className="bg-paper min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-500 text-lg mb-4">{error || "Artist not found"}</p>
                    <a href="/explore-art" className="text-tangerine hover:underline">
                        Browse other artists
                    </a>
                </div>
            </div>
        );
    }

    return <ProfileView userId={artistId} userProfile={userProfile} />;
}

