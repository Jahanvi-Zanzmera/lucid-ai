/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui";
import { toast } from "sonner";
import { AvatarComponentProps } from "./artist-profile-overview.types";
import { getSocialMediaIcon, isPlaceholderFeaturedImage } from "./artist-profile-overview.helpers";

/**
 * Avatar component with fallback to compass icon
 */
export const AvatarComponent = ({ user, className }: AvatarComponentProps) => {
    const [imageError, setImageError] = useState(false);
    const avatarUrl = user?.avatarUrl || user?.avtarUrl;

    if (avatarUrl && !imageError) {
        const isExternalUrl = avatarUrl.startsWith("http");

        return (
            <Image
                src={avatarUrl}
                alt={`${user?.username || "User"}'s avatar`}
                fill
                sizes="(max-width: 640px) 112px, (max-width: 1024px) 160px, 192px"
                className={`object-cover ${className}`}
                quality={100}
                unoptimized={isExternalUrl}
                onError={() => setImageError(true)}
                priority
            />
        );
    }

    return (
        <div
            className={`absolute inset-0 ${className} bg-tangerine flex items-center justify-center`}
        >
            <Image
                src="/icon/compass.svg"
                alt="Default avatar"
                width={72}
                height={72}
                className="w-16 h-16"
                priority
            />
        </div>
    );
};

/**
 * Loading skeleton for the profile overview
 */
export const ProfileSkeleton = () => (
    <section className="w-full h-[66.666vh] bg-paper">
        <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
            {/* Left Column Skeleton */}
            <div className="bg-paper p-6 sm:p-8 lg:p-12 flex flex-col">
                <div className="flex items-start justify-between mb-8">
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28">
                        <div
                            className="absolute rounded-full animate-pulse"
                            style={{
                                background:
                                    "radial-gradient(circle at 50% 50%, #F2FFB3 0%, #F2FFB3 45%, #FC4015 75%, #FC4015 100%)",
                                filter: "blur(4px)",
                                WebkitFilter: "blur(4px)",
                                width: "calc(100% + 8px)",
                                height: "calc(100% + 8px)",
                                top: "-4px",
                                left: "-4px",
                                zIndex: 0,
                                opacity: 0.85,
                            }}
                        />
                        <div
                            className="relative w-full h-full rounded-full bg-paper border border-keylime"
                            style={{
                                zIndex: 1,
                                margin: "2px",
                            }}
                        />
                    </div>
                    <div className="h-9 w-24 bg-gray-200 rounded-full animate-pulse" />
                </div>
                <div className="h-8 bg-gray-200 rounded-md animate-pulse w-48 mb-2" />
                <div className="h-6 bg-gray-200 rounded-md animate-pulse w-32 mb-12" />
                <div className="h-10 bg-gray-200 rounded-md animate-pulse w-40 mb-8" />
                <div className="space-y-3 flex-1">
                    <div className="h-4 bg-gray-200 rounded-md animate-pulse w-full" />
                    <div className="h-4 bg-gray-200 rounded-md animate-pulse w-5/6" />
                    <div className="h-4 bg-gray-200 rounded-md animate-pulse w-4/5" />
                </div>
                <div className="flex items-center gap-4 mt-auto">
                    <div className="h-6 w-6 bg-gray-200 rounded animate-pulse" />
                    <div className="h-6 w-6 bg-gray-200 rounded animate-pulse" />
                    <div className="h-10 bg-gray-200 rounded-md animate-pulse w-48 ml-auto" />
                </div>
            </div>
            {/* Right Column Skeleton */}
            <div className="bg-gray-100 animate-pulse hidden lg:block" />
        </div>
    </section>
);

/**
 * Error state component
 */
export const ProfileError = ({ error }: { error: string }) => (
    <section className="w-full min-h-[50vh] bg-paper flex items-center justify-center">
        <div className="text-center">
            <p className="text-red-500 text-lg mb-4">{error}</p>
        </div>
    </section>
);

/**
 * Social media links component
 */
export const SocialMediaLinks = ({ socialLinks }: { socialLinks: any }) => {
    if (!socialLinks || Object.keys(socialLinks).length === 0) {
        return <></>;
    }

    return (
        <>
            {Object.entries(socialLinks).map(([platform, url]) => {
                if (!url || typeof url !== "string" || url.trim() === "") return null;

                // Special handling for Twitter/X to use SVG file
                if (platform === "twitter") {
                    return (
                        <a
                            key={platform}
                            href={url as string}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center w-6 h-6"
                            aria-label={platform}
                        >
                            <Image
                                src="/icon/X.svg"
                                alt="X (Twitter)"
                                width={24}
                                height={24}
                                className="w-6 h-6"
                                style={{
                                    filter: "brightness(0) saturate(100%) invert(8%) sepia(15%) saturate(2000%) hue-rotate(180deg) brightness(95%) contrast(95%)",
                                }}
                            />
                        </a>
                    );
                }

                const iconData = getSocialMediaIcon(platform);
                const { icon: Icon } = iconData;

                return (
                    <a
                        key={platform}
                        href={url as string}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center w-6 h-6"
                        aria-label={platform}
                    >
                        {iconData.isCustom ? (
                            <Icon
                                size={24}
                                className="w-6 h-6"
                                style={{
                                    color: "#001032",
                                }}
                            />
                        ) : (
                            <Icon
                                size={24}
                                strokeWidth={2}
                                style={{
                                    color: "#001032",
                                    stroke: "#001032",
                                    fill: "none",
                                }}
                            />
                        )}
                    </a>
                );
            })}
        </>
    );
};

/**
 * Featured media component (image or video)
 */
export const FeaturedMedia = ({
    featuredImageUrl,
    featuredMediaType,
    displayUser,
    setFeaturedImageUrl,
    setFeaturedMediaType,
    className = "",
}: {
    featuredImageUrl: string | null;
    featuredMediaType: "image" | "video" | null;
    displayUser: any;
    setFeaturedImageUrl: (url: string | null) => void;
    setFeaturedMediaType: (type: "image" | "video" | null) => void;
    className?: string;
}) => {
    if (!featuredImageUrl || isPlaceholderFeaturedImage(featuredImageUrl)) {
        return <div className={`w-full h-full bg-gray-200 ${className}`} />;
    }

    if (featuredMediaType === "video") {
        return (
            <video
                key={featuredImageUrl}
                src={featuredImageUrl}
                className={`w-full h-full object-cover ${className}`}
                controls
                muted
                playsInline
                loop
                onError={(e) => {
                    console.error("Featured video failed to load:", featuredImageUrl, e);
                    setFeaturedImageUrl(null);
                    setFeaturedMediaType(null);
                }}
            />
        );
    }

    return (
        <Image
            key={featuredImageUrl}
            src={featuredImageUrl}
            alt={`${displayUser?.username || "Artist"}'s featured image`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className={`object-cover ${className}`}
            quality={100}
            unoptimized={featuredImageUrl.startsWith("http")}
            priority
            onError={(e) => {
                console.error("Featured image failed to load:", featuredImageUrl, e);
                const cacheBustUrl = `${featuredImageUrl}?t=${Date.now()}`;
                setFeaturedImageUrl(cacheBustUrl);

                if (featuredImageUrl.includes("?t=")) {
                    setFeaturedImageUrl(null);
                    setFeaturedMediaType(null);
                }
            }}
        />
    );
};

/**
 * Request Assignment button component
 */
export const RequestAssignmentButton = () => (
    <Button
        variant="outline"
        size="md"
        className="border-tangerine text-tangerine hover:bg-tangerine hover:text-paper hover:border-tangerine uppercase font-medium flex-shrink-0"
        onClick={() => toast.info("Request assignment will be available soon.")}
    >
        REQUEST ASSIGNMENT
    </Button>
);

/**
 * Edit Profile button component
 */
export const EditProfileButton = () => (
    <div className="absolute top-4 -right-1 sm:-right-1.5 lg:-right-2 z-10">
        <Button
            variant="ghost"
            size="sm"
            asChild
            className="text-grey text-sm underline flex-shrink-0"
        >
            <Link href="/artist/profile/edit">Edit Profile</Link>
        </Button>
    </div>
);

/**
 * Account action buttons (Account Info & Logout)
 */
export const AccountActionButtons = ({ onLogout }: { onLogout: () => void }) => (
    <div className="absolute top-4 right-4 flex flex-row gap-2 z-10">
        <Button
            variant="tangerine"
            size="sm"
            asChild
            className="text-aqua-marine font-medium"
        >
            <Link href="/artist/statistics">Account Info</Link>
        </Button>
        <Button
            variant="tangerine"
            size="sm"
            onClick={onLogout}
            className="text-aqua-marine font-medium"
        >
            Log Out
        </Button>
    </div>
);
