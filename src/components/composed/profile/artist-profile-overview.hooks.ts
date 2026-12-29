/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from "react";
import { userApi } from "@/api/user";
import { UserProfile } from "@/api/common/profile-types";
import { isVideoUrl } from "./artist-profile-overview.helpers";

/**
 * Custom hook to manage user profile fetching with retry logic
 */
export const useUserProfile = (
    userId?: string,
    providedUserProfile?: UserProfile,
    isAuthenticated?: boolean
) => {
    const [userProfile, setUserProfile] = useState<UserProfile | null>(
        providedUserProfile || null
    );
    const [isLoading, setIsLoading] = useState(!providedUserProfile);
    const [error, setError] = useState<string | null>(null);

    const fetchUser = useCallback(
        async (retryCount = 0, delay = 1000) => {
            // If userProfile is provided, use it directly
            if (providedUserProfile) {
                setUserProfile(providedUserProfile);
                setIsLoading(false);
                return;
            }

            // If userId is provided, fetch that user
            if (userId) {
                try {
                    if (retryCount === 0) {
                        setIsLoading(true);
                        setError(null);
                    }

                    const response = await userApi.getUserById(userId);

                    if (response.success && response.data) {
                        setUserProfile(response.data);
                        setIsLoading(false);
                    } else {
                        if (
                            response.message?.includes("Too many requests") &&
                            retryCount < 3
                        ) {
                            const jitter = Math.random() * 500;
                            setTimeout(
                                () => fetchUser(retryCount + 1, delay * 2 + jitter),
                                delay
                            );
                        } else {
                            console.error("Failed to fetch user profile:", response.message);
                            setError(response.message || "Failed to fetch user profile");
                            setIsLoading(false);
                        }
                    }
                } catch (err: any) {
                    const errorMessage = err.message || "Error fetching user profile";

                    if (
                        (errorMessage.includes("Too many requests") || err.status === 429) &&
                        retryCount < 3
                    ) {
                        const jitter = Math.random() * 500;
                        setTimeout(
                            () => fetchUser(retryCount + 1, delay * 2 + jitter),
                            delay
                        );
                    } else {
                        console.error("Error fetching user profile:", err);
                        setError(errorMessage);
                        setIsLoading(false);
                    }
                }
                return;
            }

            // Otherwise, fetch current user (requires authentication)
            if (!isAuthenticated) {
                setIsLoading(false);
                return;
            }

            try {
                if (retryCount === 0) {
                    setIsLoading(true);
                    setError(null);
                }

                const response = await userApi.getCurrentUser();

                if (response.success && response.data) {
                    setUserProfile(response.data);
                    setIsLoading(false);
                } else {
                    if (
                        response.message?.includes("Too many requests") &&
                        retryCount < 3
                    ) {
                        const jitter = Math.random() * 500;
                        setTimeout(
                            () => fetchUser(retryCount + 1, delay * 2 + jitter),
                            delay
                        );
                    } else {
                        console.error("Failed to fetch user profile:", response.message);
                        setError(response.message || "Failed to fetch user profile");
                        setIsLoading(false);
                    }
                }
            } catch (err: any) {
                const errorMessage = err.message || "Error fetching user profile";

                if (
                    (errorMessage.includes("Too many requests") || err.status === 429) &&
                    retryCount < 3
                ) {
                    const jitter = Math.random() * 500;
                    setTimeout(
                        () => fetchUser(retryCount + 1, delay * 2 + jitter),
                        delay
                    );
                } else {
                    console.error("Error fetching user profile:", err);
                    setError(errorMessage);
                    setIsLoading(false);
                }
            }
        },
        [isAuthenticated, userId, providedUserProfile]
    );

    return { userProfile, isLoading, error, fetchUser };
};

/**
 * Custom hook to manage featured media (image/video)
 */
export const useFeaturedMedia = (userProfile: any, currentUser: any) => {
    const [featuredImageUrl, setFeaturedImageUrl] = useState<string | null>(null);
    const [featuredMediaType, setFeaturedMediaType] = useState<
        "image" | "video" | null
    >(null);

    useEffect(() => {
        const url =
            (userProfile as any)?.featuredImageUrl ||
            (currentUser as any)?.featuredImageUrl;

        if (url && typeof url === "string" && url.trim() !== "") {
            const trimmedUrl = url.trim();
            setFeaturedImageUrl(trimmedUrl);
            setFeaturedMediaType(isVideoUrl(trimmedUrl) ? "video" : "image");
        } else {
            setFeaturedImageUrl(null);
            setFeaturedMediaType(null);
        }
    }, [userProfile, currentUser]);

    return { featuredImageUrl, featuredMediaType, setFeaturedImageUrl, setFeaturedMediaType };
};

/**
 * Custom hook to manage content visibility for smooth transitions
 */
export const useContentVisibility = (isLoading: boolean, error: string | null) => {
    const [isContentVisible, setIsContentVisible] = useState(false);

    useEffect(() => {
        if (!isLoading && !error) {
            const timer = setTimeout(() => {
                setIsContentVisible(true);
            }, 100);
            return () => clearTimeout(timer);
        }
        return () => setIsContentVisible(false);
    }, [isLoading, error]);

    return isContentVisible;
};
