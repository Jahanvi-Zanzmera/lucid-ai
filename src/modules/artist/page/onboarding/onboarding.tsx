/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/providers/auth-provider";
import { toast } from "sonner";
import { artistApi } from "@/api/artist";
import { userApi } from "@/api/user";
import { storeUserData, storeTokens } from "@/utils/auth";
import OnboardingStep1 from "./components/onboarding-step1";
import Loader from "@/components/ui/loader";

export type BasicInfo = {
    fullName: string;
    email: string;
    username: string;
    phone?: string;
    location: string;
    bio: string;
    socialLinks?: any;
};

export type OnboardingData = {
    basicInfo?: BasicInfo;
};

export default function ArtistOnboarding() {
    const { currentUser, setCurrentUser, setAuthenticated } = useAuth();
    const router = useRouter();
    const [onboardingData, setOnboardingData] = useState<OnboardingData>({});
    const [isLoading, setIsLoading] = useState(false);
    const [verifiedEmail, setVerifiedEmail] = useState<string>("");
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);

    // Helpers
    const getLocalStorageItem = (key: string): string => {
        if (typeof window === "undefined") return "";
        const value = localStorage.getItem(key);
        return typeof value === "string" ? value : "";
    };

    const parseUserFromLocalStorage = (): { email: string; role: string } => {
        if (typeof window === "undefined") return { email: "", role: "" };
        const raw = localStorage.getItem("currentUser");
        if (!raw) return { email: "", role: "" };
        try {
            const user = JSON.parse(raw) as { email?: string; role?: string };
            return { email: user.email || "", role: user.role || "" };
        } catch {
            return { email: "", role: "" };
        }
    };

    // Initialize and check user status
    useEffect(() => {
        const initialize = async () => {
            if (typeof window === "undefined") {
                setIsCheckingAuth(false);
                return;
            }

            const verifiedEmailLS = getLocalStorageItem("verifiedEmail");
            const { email: currentUserEmailLS, role: currentUserRoleLS } = parseUserFromLocalStorage();
            const email = verifiedEmailLS || currentUserEmailLS || currentUser?.email || "";
            const role = currentUserRoleLS || currentUser?.role || "";

            if (!email) {
                router.push("/signup-artist");
                setIsCheckingAuth(false);
                return;
            }

            setVerifiedEmail(email);

            // If user is already an artist with active status, redirect to profile
            // If status is pending, they need to complete onboarding
            if (role === "artist") {
                // Check if we can get status from currentUser or need to fetch it
                if (currentUser?.status === "active") {
                    router.push("/artist/profile");
                    return;
                }
                // If status is pending or unknown, continue with onboarding
            }

            // If user is authenticated, load their profile data
            // For unauthenticated users who just verified email, we'll show empty form
            const userId = getLocalStorageItem("userId");
            // Get data from sign up flow if available
            const signUpUsername = getLocalStorageItem("signUpUsername");
            const signUpFullName = getLocalStorageItem("signUpFullName");

            if (currentUser) {
                // User is authenticated - fetch their data
                try {
                    const userResponse = await userApi.getCurrentUser();
                    if (userResponse.success && userResponse.data) {
                        const user = userResponse.data;

                        // If user is artist with active status, redirect to profile
                        if (user.role === "artist" && user.status === "active") {
                            router.push("/artist/profile");
                            return;
                        }

                        // Pre-fill form with existing user data
                        setOnboardingData({
                            basicInfo: {
                                fullName: user.fullName || signUpFullName || "",
                                email: user.email,
                                username: user.username || signUpUsername || "",
                                location: user.location || "",
                                bio: user.bio || "",
                                socialLinks: user.socialLinks || {}
                            }
                        });
                    }
                } catch (error) {
                    console.error("Failed to load user data:", error);
                    // Continue with onboarding even if fetch fails
                }
            } else if (userId || verifiedEmailLS) {
                // User just verified email but not signed in yet
                // Check if there's pending onboarding data from before signin
                const pendingData = typeof window !== "undefined" ? localStorage.getItem("pendingOnboardingData") : null;
                if (pendingData) {
                    try {
                        const parsedData = JSON.parse(pendingData) as BasicInfo;
                        setOnboardingData({
                            basicInfo: {
                                ...parsedData,
                                fullName: parsedData.fullName || signUpFullName || ""
                            }
                        });
                        // Clear pending data after loading
                        localStorage.removeItem("pendingOnboardingData");
                    } catch (error) {
                        console.error("Failed to parse pending onboarding data:", error);
                        // Fall back to empty form with email
                        setOnboardingData({
                            basicInfo: {
                                email: email,
                                username: signUpUsername || "",
                                fullName: signUpFullName || "",
                                location: "",
                                bio: "",
                                socialLinks: {}
                            }
                        });
                    }
                } else {
                    // Show form with email and full name pre-filled
                    setOnboardingData({
                        basicInfo: {
                            email: email,
                            username: signUpUsername || "",
                            fullName: signUpFullName || "",
                            location: "",
                            bio: "",
                            socialLinks: {}
                        }
                    });
                }
            }

            setIsCheckingAuth(false);
        };

        const timer = setTimeout(initialize, 100);
        return () => clearTimeout(timer);
    }, [currentUser, router]);

    const handleBasicInfoComplete = async (data: BasicInfo) => {
        // Get userId from multiple sources: localStorage userId, currentUser.id from localStorage, or currentUser from context
        let userId = getLocalStorageItem("userId");

        // If userId not found, try to get it from currentUser in localStorage
        if (!userId) {
            const currentUserLS = getLocalStorageItem("currentUser");
            if (currentUserLS) {
                try {
                    const parsedUser = JSON.parse(currentUserLS) as { id?: string };
                    userId = parsedUser.id || "";
                } catch {
                    // Ignore parse errors
                }
            }
        }

        // If still not found, try to get it from currentUser in context
        if (!userId && currentUser?.id) {
            userId = currentUser.id;
        }

        // Only show popup if userId is missing from all sources
        if (!userId) {
            toast.error("Please sign in to complete your artist application", {
                description: "You need to be signed in to become an artist."
            });
            router.push("/signin");
            return;
        }

        setIsLoading(true);
        try {
            const socialLinks: any = { ...(data.socialLinks || {}) };

            const formData = new FormData();
            if (userId) formData.append('userId', userId);
            if (data.fullName) formData.append('fullName', data.fullName);
            if (data.username) formData.append('username', data.username);
            if (data.bio) formData.append('bio', data.bio);
            if (data.location) formData.append('location', data.location);
            if (Object.keys(socialLinks).length > 0) {
                formData.append('socialLinks', JSON.stringify(socialLinks));
            }

            // Add flag to indicate this is an onboarding update
            formData.append('isOnboarding', 'true');

            // If user needs to become an artist, add role update flag
            const userRole = currentUser?.role || getLocalStorageItem("userRole");
            if (userRole !== "artist") {
                formData.append('updateRoleToArtist', 'true');
            }

            // Update profile using artist API (handles all fields including role)
            const profileResponse = await artistApi.updateProfile(formData);

            if (!profileResponse.success) {
                throw new Error(profileResponse.message || "Failed to update profile");
            }

            // Backend returns tokens and user data when isOnboarding is true
            const responseData = profileResponse.data as any;

            const accessToken = responseData?.accessToken;
            const refreshToken = responseData?.refreshToken;
            const userFromResponse = responseData?.user;

            if (accessToken && refreshToken && userFromResponse) {
                // Store tokens in localStorage
                storeTokens(accessToken, refreshToken);

                // Store user data in localStorage
                const authUser = {
                    id: userFromResponse.id,
                    email: userFromResponse.email,
                    username: userFromResponse.username,
                    role: userFromResponse.role,
                    status: userFromResponse.status
                };
                storeUserData(authUser);

                // Update auth context - IMPORTANT: set authenticated state
                setAuthenticated(true);
                setCurrentUser(authUser);

                if (typeof window !== "undefined") {
                    localStorage.setItem("userRole", userFromResponse.role);
                }

                // Set httpOnly cookies via route handler for SSR middleware
                try {
                    await fetch("/api/auth/set-session", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ accessToken, refreshToken }),
                    });
                } catch (cookieErr) {
                    console.error("Failed to set session cookies:", cookieErr);
                }

                toast.success("Profile updated successfully!", {
                    description: "Your profile has been updated. Welcome to the platform!",
                });

                // Clear sign up data from localStorage after successful onboarding
                if (typeof window !== "undefined") {
                    localStorage.removeItem("signUpUsername");
                    localStorage.removeItem("signUpFullName");
                }

                router.push("/artist/profile");
            } else {
                // Fallback: if tokens not in response, fetch user data using getUserById
                const userResponse = await userApi.getUserById(userId);
                if (userResponse.success && userResponse.data) {
                    const updatedUser = userResponse.data;
                    const authUser = {
                        id: updatedUser.id,
                        email: updatedUser.email,
                        username: updatedUser.username,
                        role: updatedUser.role,
                        status: updatedUser.status
                    };

                    storeUserData(authUser);

                    if (typeof window !== "undefined") {
                        localStorage.setItem("userRole", updatedUser.role);
                    }

                    toast.info("Profile updated successfully!", {
                        description: "Please sign in to access your artist profile.",
                    });
                    router.push("/signin");
                }
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
            toast.error("Failed to complete onboarding", {
                description: errorMessage
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Show loading if checking authentication
    if (isCheckingAuth) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader
                    size="lg"
                    className="text-center"
                />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-paper my-12">
            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Progress Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <h1 className="font-montserrat text-3xl font-bold text-tangerine uppercase">Basic Information</h1>
                        {/* <div className="text-sm text-gray-600">
                            Step {ONBOARDING_STEPS.indexOf(currentStep) + 1} of {ONBOARDING_STEPS.length}
                        </div> */}
                    </div>

                    {/* Notice for users */}
                    {verifiedEmail && (
                        <div className=" p-4 mb-4">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <svg className="h-5 w-5 text-tangerine" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm text-tangerine">
                                        {currentUser ? (
                                            <>
                                                <strong>Welcome!</strong> You&apos;re applying to become an artist as {verifiedEmail}.
                                                Complete the application below to start selling your artwork.
                                            </>
                                        ) : (
                                            <>
                                                <strong>Note:</strong> You&apos;re filling out your application as {verifiedEmail}.
                                                You&apos;ll need to sign in after completing the form to submit your application.
                                            </>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Progress Bar */}
                    {/* <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-night-sky h-2 rounded-full transition-all duration-300"
                            style={{
                                width: `${((ONBOARDING_STEPS.indexOf(currentStep) + 1) / ONBOARDING_STEPS.length) * 100}%`
                            }}
                        />
                    </div> */}

                    {/* Step Labels */}
                    {/* <div className="flex justify-between mt-2 text-sm text-night-sky">
                        <span className={currentStep === "basic_info" ? "text-tangerine font-medium" : ""}>Basic Info</span>
                        <span className={currentStep === "sample_work" ? "text-tangerine font-medium" : ""}>Sample Work</span>
                        <span className={currentStep === "questionnaire" ? "text-tangerine font-medium" : ""}>Questionnaire</span>
                        <span className={currentStep === "review" ? "text-tangerine font-medium" : ""}>Review</span>
                    </div> */}
                </div>

                {/* Onboarding Form */}
                <div className="bg-paper rounded-lg shadow-sm border p-6 relative">
                    {isLoading && (
                        <div className="absolute inset-0 bg-paper/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
                            <Loader
                                size="lg"
                                className="text-center"
                            />
                        </div>
                    )}
                    <OnboardingStep1
                        data={onboardingData.basicInfo}
                        onComplete={handleBasicInfoComplete}
                        isLoading={isLoading}
                        verifiedEmail={verifiedEmail}
                    />
                </div>
            </div>
        </div>
    );
}
