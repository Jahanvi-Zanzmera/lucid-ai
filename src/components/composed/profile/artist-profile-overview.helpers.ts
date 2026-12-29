import {
    Globe,
    Instagram,
    Youtube,
    Facebook,
    Linkedin,
    ExternalLink,
} from "lucide-react";
import {
    TikTokIcon,
    BehanceIcon,
    DribbbleIcon,
    PinterestIcon,
} from "./artist-profile-overview.icons";
import { SocialMediaIconData } from "./artist-profile-overview.types";

/**
 * Determines if a URL is a placeholder featured image
 */
export const isPlaceholderFeaturedImage = (url?: string | null): boolean => {
    if (!url) return true;
    const lower = url.toLowerCase();
    return lower.includes("default_pfp") || lower.includes("placeholder");
};

/**
 * Determines if a URL is a video based on file extension
 */
export const isVideoUrl = (url: string): boolean => {
    if (!url) return false;
    const urlLower = url.toLowerCase();
    return urlLower.match(/\.(mp4|webm|mov|avi)(\?|$)/i) !== null;
};

/**
 * Gets the appropriate social media icon for a platform
 */
export const getSocialMediaIcon = (platform: string): SocialMediaIconData => {
    const icons: Record<string, SocialMediaIconData> = {
        website: { icon: Globe },
        instagram: { icon: Instagram },
        youtube: { icon: Youtube },
        facebook: { icon: Facebook },
        linkedin: { icon: Linkedin },
        tiktok: { icon: TikTokIcon, isCustom: true },
        behance: { icon: BehanceIcon, isCustom: true },
        dribbble: { icon: DribbbleIcon, isCustom: true },
        pinterest: { icon: PinterestIcon, isCustom: true },
    };

    return icons[platform] || { icon: ExternalLink };
};

/**
 * Generates the heading text for the artist profile
 */
export const getHeadingText = (username?: string): string => {
    return `${(username ?? "ARTIST").toUpperCase()}’S ART`;
};
