/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/store/providers/auth-provider";
import { userApi } from "@/api/user";
import { UserProfile } from "@/api/common/profile-types";
import Image from "next/image";

interface ProfileHeaderStripProps {
    showFeaturedImage?: boolean;
    userType?: "artist" | "buyer";
    refreshTrigger?: number;
    userId?: string;
    userProfile?: UserProfile;
}

// Common hook for fetching user profile data
const useUserProfile = (refreshTrigger?: number, userId?: string, providedUserProfile?: UserProfile) => {
    const { isAuthenticated, currentUser } = useAuth();
    const [userProfile, setUserProfile] = useState<UserProfile | null>(providedUserProfile || null);
    const [isLoading, setIsLoading] = useState(!providedUserProfile);
    const [error, setError] = useState<string | null>(null);

    // Use fetched user profile data or fallback to currentUser
    const displayUser = userProfile || currentUser;

    // Fetch user details
    useEffect(() => {
        // If userProfile is provided, use it directly
        if (providedUserProfile) {
            setUserProfile(providedUserProfile);
            setIsLoading(false);
            return;
        }

        const fetchUser = async () => {
            // If userId is provided, fetch that user
            if (userId) {
                try {
                    setIsLoading(true);
                    setError(null);
                    const response = await userApi.getUserById(userId);

                    if (response.success && response.data) {
                        setUserProfile(response.data);
                    } else {
                        console.error('Failed to fetch user profile:', response.message);
                        setError(response.message || 'Failed to fetch user profile');
                    }
                } catch (err: any) {
                    console.error('Error fetching user profile:', err);
                    setError(err.message || 'Error fetching user profile');
                } finally {
                    setIsLoading(false);
                }
                return;
            }

            // Otherwise, fetch current user (requires authentication)
            if (!isAuthenticated) {
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                setError(null);
                const response = await userApi.getCurrentUser();

                if (response.success && response.data) {
                    setUserProfile(response.data);
                } else {
                    console.error('Failed to fetch user profile:', response.message);
                    setError(response.message || 'Failed to fetch user profile');
                }
            } catch (err: any) {
                console.error('Error fetching user profile:', err);
                setError(err.message || 'Error fetching user profile');
            } finally {
                setIsLoading(false);
            }
        };

        fetchUser();
    }, [isAuthenticated, refreshTrigger, userId, providedUserProfile]);

    return { isLoading, error, displayUser };
};

// Loading state component
const HeaderStripSkeleton = () => (
    <div className="bg-lavender h-96 w-full relative overflow-hidden">
        {/* Skeleton loading effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-lavender/80" />

        <div className="relative z-10 h-full flex items-start justify-end px-4 sm:px-6 pt-3">
            <div className="bg-paper/20 backdrop-blur-sm px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-full">
                Loading...
            </div>
        </div>
    </div>
);

// Error state component
const HeaderStripError = ({ error }: { error: string }) => (
    <div className="bg-lavender h-96 w-full flex items-center justify-center">
        <div className="text-red-200">Error loading profile: {error}</div>
    </div>
);

// Artist-specific header strip
export function ArtistProfileHeaderStrip({ showFeaturedImage = true, refreshTrigger, userId, userProfile }: ProfileHeaderStripProps) {
    const { isLoading, error, displayUser } = useUserProfile(refreshTrigger, userId, userProfile);
    const [featuredImageUrl, setFeaturedImageUrl] = useState<string | null>(null);

    // Update featuredImageUrl when displayUser changes
    useEffect(() => {
        const url = (displayUser as any)?.featuredImageUrl;
        if (url) {
            setFeaturedImageUrl(url);
        } else {
            setFeaturedImageUrl(null);
        }
    }, [displayUser]);

    if (isLoading) return <HeaderStripSkeleton />;
    if (error) return <HeaderStripError error={error} />;

    return (
        <div className="bg-lavender h-96 w-full relative overflow-hidden">
            {/* Featured Image Background */}
            {showFeaturedImage && featuredImageUrl && (
                <div className="absolute inset-0">
                    <Image
                        key={featuredImageUrl}
                        src={featuredImageUrl}
                        alt={`${displayUser?.username || 'User'}'s featured image`}
                        fill
                        className="object-cover"
                        priority
                        onError={(e) => {
                            console.error('Featured image failed to load:', featuredImageUrl, e);
                            // Try to load with a cache-busting parameter
                            const cacheBustUrl = `${featuredImageUrl}?t=${Date.now()}`;
                            setFeaturedImageUrl(cacheBustUrl);

                            // If this is already a cache-busted URL, fallback to null
                            if (featuredImageUrl.includes('?t=')) {
                                setFeaturedImageUrl(null);
                            }
                        }}
                    />
                    <div className="absolute inset-0 bg-black/20" />
                </div>
            )}

            {/* Gradient Overlay */}
            {/* <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-lavender/80" /> */}

            {/* Content - No button for artist as per requirement */}
            <div className="relative z-10 h-full flex items-start justify-end px-4 sm:px-6 pt-3">
            </div>
        </div>
    );
}

// Buyer-specific header strip
export function BuyerProfileHeaderStrip({ showFeaturedImage = true, refreshTrigger, userId, userProfile }: ProfileHeaderStripProps) {
    const { isLoading, error, displayUser } = useUserProfile(refreshTrigger, userId, userProfile);
    const [featuredImageUrl, setFeaturedImageUrl] = useState<string | null>(null);

    // Update featuredImageUrl when displayUser changes
    useEffect(() => {
        const url = (displayUser as any)?.featuredImageUrl;
        if (url) {
            setFeaturedImageUrl(url);
        } else {
            setFeaturedImageUrl(null);
        }
    }, [displayUser]);

    if (isLoading) return <HeaderStripSkeleton />;
    if (error) return <HeaderStripError error={error} />;

    return (
        <div className="bg-lavender h-96 w-full relative overflow-hidden ">
            {showFeaturedImage && featuredImageUrl && (
                <div className="absolute inset-0">
                    <Image
                        key={featuredImageUrl}
                        src={featuredImageUrl}
                        alt={`${displayUser?.username || 'User'}'s featured image`}
                        fill
                        className="object-cover"
                        priority
                        onError={(e) => {
                            console.error('Featured image failed to load:', featuredImageUrl, e);
                            // Try to load with a cache-busting parameter
                            const cacheBustUrl = `${featuredImageUrl}?t=${Date.now()}`;
                            setFeaturedImageUrl(cacheBustUrl);

                            // If this is already a cache-busted URL, fallback to null
                            if (featuredImageUrl.includes('?t=')) {
                                setFeaturedImageUrl(null);
                            }
                        }}
                    />
                    <div className="absolute inset-0 bg-black/20" />
                </div>
            )}


            <div className="relative z-10 h-full flex items-start justify-end px-4 sm:px-6 pt-12">
                <a
                    href="/buyer/profile/edit"
                    className="bg-night-sky text-white px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-full shadow-sm hover:bg-night-sky/90 transition-colors"
                >
                    Edit Profile
                </a>
            </div>
        </div>
    );
}

// Default export that determines which component to render based on userType
export default function ProfileHeaderStrip({ showFeaturedImage = true, userType, refreshTrigger, userId, userProfile }: ProfileHeaderStripProps) {
    const { currentUser } = useAuth();
    const role = userType || userProfile?.role || currentUser?.role;

    if (role === "artist") {
        return <ArtistProfileHeaderStrip showFeaturedImage={showFeaturedImage} refreshTrigger={refreshTrigger} userId={userId} userProfile={userProfile} />;
    }

    return <BuyerProfileHeaderStrip showFeaturedImage={showFeaturedImage} refreshTrigger={refreshTrigger} userId={userId} userProfile={userProfile} />;
}

