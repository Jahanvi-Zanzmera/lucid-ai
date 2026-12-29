/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect } from "react";
import { useAuth } from "@/store/providers/auth-provider";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ArtistProfileOverviewProps } from "./artist-profile-overview.types";
import { getHeadingText } from "./artist-profile-overview.helpers";
import {
    useUserProfile,
    useFeaturedMedia,
    useContentVisibility,
} from "./artist-profile-overview.hooks";
import {
    AvatarComponent,
    ProfileSkeleton,
    ProfileError,
    SocialMediaLinks,
    FeaturedMedia,
    RequestAssignmentButton,
    EditProfileButton,
    AccountActionButtons,
} from "./artist-profile-overview.ui";

export default function ArtistProfileOverview({
    refreshTrigger,
    userId,
    userProfile: providedUserProfile,
}: ArtistProfileOverviewProps) {
    const { isAuthenticated, currentUser, logout } = useAuth();
    const router = useRouter();

    // Custom hooks
    const { userProfile, isLoading, error, fetchUser } = useUserProfile(
        userId,
        providedUserProfile,
        isAuthenticated
    );

    const { featuredImageUrl, featuredMediaType, setFeaturedImageUrl, setFeaturedMediaType } =
        useFeaturedMedia(userProfile, currentUser);

    const isContentVisible = useContentVisibility(isLoading, error);

    // Fetch user details
    useEffect(() => {
        fetchUser();
    }, [fetchUser, refreshTrigger]);

    // Handlers
    const handleLogout = () => {
        logout();
        localStorage.clear();
        router.push("/signin");
    };

    // Computed values
    const displayUser = userProfile || currentUser;
    const headingText = getHeadingText(displayUser?.username);
    const isOwnProfile = isAuthenticated && (currentUser?.id === displayUser?.id || !userId);

    // Loading state
    if (isLoading) {
        return <ProfileSkeleton />;
    }

    // Error state
    if (error) {
        return <ProfileError error={error} />;
    }

    return (
        <section
            className={cn(
                "block w-full lg:h-[62vh] h-auto bg-paper lg:overflow-hidden",
                "transition-opacity duration-500 ease-in-out",
                isContentVisible ? "opacity-100" : "opacity-0"
            )}
            style={{ visibility: "visible" }}
        >
            <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] h-full w-full relative">
                {/* Left Column - Artist Details (40%) */}
                <div className="relative bg-paper p-3 min-[425px]:p-5 sm:p-5 lg:p-6 flex flex-col lg:h-full h-auto lg:overflow-hidden rounded-t-[2rem] lg:rounded-none -mt-6 lg:mt-0 z-20">
                    {/* Edit Profile Button - Top Right Corner */}
                    {isOwnProfile && <EditProfileButton />}

                    {/* Top Section: Avatar, Name/Location */}
                    <div className="flex items-start mb-3 sm:mb-4 gap-2 sm:gap-3">
                        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-2 lg:gap-6 flex-1 min-w-0">
                            {/* Profile Picture */}
                            <div
                                className="relative w-20 h-20 min-[425px]:w-24 min-[425px]:h-24 sm:w-20 sm:h-20 lg:w-24 lg:h-24 flex-shrink-0 -mt-16 lg:mt-0 border-[4px] border-paper rounded-full"
                                style={{ minWidth: "56px", minHeight: "56px" }}
                            >
                                {/* Blurred gradient border layer */}
                                <div
                                    className="absolute rounded-full"
                                    style={{
                                        background:
                                            "radial-gradient(78.57% 78.57% at 27.55% 12.24%, #F2FFB3 0%, #FC4015 67.79%)",
                                        filter: "blur(7px)",
                                        width: "calc(100% + 2px)",
                                        height: "calc(100% + 2px)",
                                        top: "50%",
                                        left: "50%",
                                        transform: "translate(-50%, -50%)",
                                        zIndex: 0,
                                        opacity: 0.85,
                                    }}
                                />

                                <div
                                    className="relative w-full h-full rounded-full overflow-hidden bg-paper flex items-center justify-center border border-keylime"
                                    style={{
                                        zIndex: 1,
                                        margin: "2px",
                                    }}
                                >
                                    <AvatarComponent user={displayUser} className="rounded-full" />
                                </div>
                            </div>

                            {/* Artist Name and Location */}
                            <div className="flex flex-col min-w-0 flex-1 mt-2 lg:mt-0">
                                <h1 className="font-montserrat font-semibold text-xl min-[425px]:text-2xl sm:text-2xl lg:text-3xl text-black uppercase break-words">
                                    {headingText}
                                </h1>
                                {(displayUser as any)?.location && (
                                    <p className="font-subheader text-tangerine font-medium text-xs sm:text-sm uppercase mt-1 lg:mt-2">
                                        {(displayUser as any).location}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Spacer to push content to bottom */}
                    <div className="flex-1"></div>

                    <div className="flex-shrink-0">
                        <h2 className="font-subheader font-normal text-xl sm:text-2xl lg:text-3xl text-black uppercase mb-2 sm:mb-3">
                            VISION
                        </h2>
                        <div className="mb-3 sm:mb-4 max-w-[85%]">
                            {(displayUser as any)?.bio ? (
                                <p className="text-night-sky leading-relaxed text-xs sm:text-sm">
                                    {(displayUser as any).bio}
                                </p>
                            ) : (
                                isOwnProfile && (
                                    <p className="text-night-sky/60 leading-relaxed text-xs sm:text-sm italic">
                                        <Link
                                            href="/artist/profile/edit"
                                            className="text-tangerine hover:underline"
                                        >
                                            Add your bio
                                        </Link>{" "}
                                        to tell people about your art and inspiration.
                                    </p>
                                )
                            )}
                        </div>
                    </div>

                    {/* Social Media and Request Assignment Section - Below VISION */}
                    <div className="pt-2 sm:pt-3 flex-shrink-0">
                        <div className="flex items-center justify-between gap-4 flex-wrap">
                            {/* Social Media Icons */}
                            <div className="flex items-center gap-4">
                                <SocialMediaLinks
                                    socialLinks={(displayUser as any)?.socialLinks}
                                />
                            </div>

                            {/* REQUEST ASSIGNMENT Button - Show when artist is available for assignments */}
                            {(displayUser as any)?.availableForAssignment && <RequestAssignmentButton />}
                        </div>
                    </div>
                </div>

                {/* Right Column - Featured Image/Video (Desktop - 60%) */}
                <div className="relative w-full h-full hidden lg:block overflow-hidden">
                    <FeaturedMedia
                        featuredImageUrl={featuredImageUrl}
                        featuredMediaType={featuredMediaType}
                        displayUser={displayUser}
                        setFeaturedImageUrl={setFeaturedImageUrl}
                        setFeaturedMediaType={setFeaturedMediaType}
                    />

                    {/* Account Info & Logout Buttons - Top Right Corner */}
                    {isOwnProfile && <AccountActionButtons onLogout={handleLogout} />}
                </div>

                {/* Mobile: Show featured image/video below content (Reordered to top via 'order-first') */}
                <div className="relative w-full h-56 min-[425px]:h-64 sm:h-80 lg:hidden order-first">
                    <FeaturedMedia
                        featuredImageUrl={featuredImageUrl}
                        featuredMediaType={featuredMediaType}
                        displayUser={displayUser}
                        setFeaturedImageUrl={setFeaturedImageUrl}
                        setFeaturedMediaType={setFeaturedMediaType}
                    />
                    
                    {/* Account Info & Logout Buttons - Top Right Corner (Mobile) */}
                    {isOwnProfile && <AccountActionButtons onLogout={handleLogout} />}
                </div>
            </div>
        </section>
    );
}
